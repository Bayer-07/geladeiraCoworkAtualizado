import { Prisma } from '@prisma/client';
import prisma from '../../prisma';
import { AppError } from '../../middlewares/errorHandler';
import { generatePixPayload, generateQRCode } from '../../utils/pix';
import { sendInstantCampaignForSale } from '../../integrations/natyCampaign';
import { isNatyCampaignEnabled } from '../settings/settings.service';

interface SaleItem {
  productId: string;
  quantity: number;
}

export async function createSale(userId: string, items: SaleItem[]) {
  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findFirst({ where: { id: userId, active: true } });
    if (!user) throw new AppError('Usuário não encontrado ou inativo', 404);

    if (!items || items.length === 0) throw new AppError('Carrinho vazio');

    let totalAmount = 0;
    const itemsWithPrices: {
      productId: string;
      quantity: number;
      unitPrice: number;
      subtotal: number;
    }[] = [];

    for (const item of items) {
      if (item.quantity <= 0) throw new AppError(`Quantidade inválida para o produto`);

      const product = await tx.product.findFirst({
        where: { id: item.productId, active: true },
      });

      if (!product) throw new AppError(`Produto não encontrado ou inativo`);
      if (product.stockQuantity < item.quantity) {
        throw new AppError(`Estoque insuficiente para ${product.name}. Disponível: ${product.stockQuantity}`);
      }

      const unitPrice = Number(product.price);
      const subtotal = unitPrice * item.quantity;
      totalAmount += subtotal;

      itemsWithPrices.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice,
        subtotal,
      });
    }

    const pixCode = generatePixPayload(totalAmount);

    const sale = await tx.sale.create({
      data: {
        userId,
        totalAmount,
        pixCode,
        items: {
          create: itemsWithPrices,
        },
      },
      include: {
        user: true,
        items: {
          include: { product: { include: { category: true } } },
        },
      },
    });

    for (const item of itemsWithPrices) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stockQuantity: { decrement: item.quantity } },
      });
    }

    return { sale, pixCode };
  });

  const pixQRCode = await generateQRCode(result.pixCode);
  const shouldSendCampaign = await isNatyCampaignEnabled();

  if (shouldSendCampaign) {
    await sendInstantCampaignForSale(result.sale);
  }

  return {
    sale: result.sale,
    pixCode: result.pixCode,
    pixQRCode,
  };
}

export async function findAll(params: {
  startDate?: string;
  endDate?: string;
  userId?: string;
  productId?: string;
}) {
  const where: Prisma.SaleWhereInput = {};

  if (params.startDate || params.endDate) {
    where.createdAt = {
      ...(params.startDate && { gte: new Date(params.startDate) }),
      ...(params.endDate && { lte: new Date(params.endDate + 'T23:59:59') }),
    };
  }

  if (params.userId) where.userId = params.userId;

  if (params.productId) {
    where.items = { some: { productId: params.productId } };
  }

  return prisma.sale.findMany({
    where,
    include: {
      user: true,
      items: {
        include: { product: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function findById(id: string) {
  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      user: true,
      items: {
        include: { product: { include: { category: true } } },
      },
    },
  });
  if (!sale) throw new AppError('Compra não encontrada', 404);
  return sale;
}
