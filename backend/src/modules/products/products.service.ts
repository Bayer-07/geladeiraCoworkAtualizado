import prisma from '../../prisma';
import { AppError } from '../../middlewares/errorHandler';
import fs from 'fs';
import path from 'path';

interface ProductData {
  name: string;
  price: number;
  stockQuantity: number;
  minimumStock: number;
  categoryId: string;
  imageUrl?: string;
}

export async function findAll(params: {
  activeOnly?: boolean;
  categoryId?: string;
  includeCategory?: boolean;
}) {
  return prisma.product.findMany({
    where: {
      active: params.activeOnly ? true : undefined,
      categoryId: params.categoryId || undefined,
    },
    include: { category: params.includeCategory ?? true },
    orderBy: [{ categoryId: 'asc' }, { name: 'asc' }],
  });
}

export async function findById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true },
  });
  if (!product) throw new AppError('Produto não encontrado', 404);
  return product;
}

export async function create(data: ProductData) {
  if (data.price < 0) throw new AppError('Preço não pode ser negativo');
  if (data.stockQuantity < 0) throw new AppError('Estoque não pode ser negativo');
  return prisma.product.create({
    data: {
      name: data.name,
      price: data.price,
      stockQuantity: data.stockQuantity,
      minimumStock: data.minimumStock,
      categoryId: data.categoryId,
      imageUrl: data.imageUrl,
    },
    include: { category: true },
  });
}

export async function update(id: string, data: Partial<ProductData>, oldImageUrl?: string) {
  await findById(id);

  if (data.price !== undefined && data.price < 0) throw new AppError('Preço não pode ser negativo');
  if (data.stockQuantity !== undefined && data.stockQuantity < 0) throw new AppError('Estoque não pode ser negativo');

  if (data.imageUrl && oldImageUrl && oldImageUrl.startsWith('/uploads/')) {
    const oldPath = path.join(process.cwd(), oldImageUrl);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }

  return prisma.product.update({
    where: { id },
    data: {
      name: data.name,
      price: data.price,
      stockQuantity: data.stockQuantity,
      minimumStock: data.minimumStock,
      categoryId: data.categoryId,
      imageUrl: data.imageUrl,
    },
    include: { category: true },
  });
}

export async function remove(id: string) {
  const product = await findById(id);
  const hasSales = await prisma.saleItem.findFirst({ where: { productId: id } });
  if (hasSales) throw new AppError('Produto possui vendas registradas e não pode ser excluído', 400);

  if (product.imageUrl?.startsWith('/uploads/')) {
    const imgPath = path.join(process.cwd(), product.imageUrl);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }

  return prisma.product.delete({ where: { id } });
}

export async function toggleActive(id: string) {
  const product = await findById(id);
  return prisma.product.update({ where: { id }, data: { active: !product.active } });
}

export async function updateStock(id: string, quantity: number) {
  if (quantity < 0) throw new AppError('Quantidade não pode ser negativa');
  await findById(id);
  return prisma.product.update({
    where: { id },
    data: { stockQuantity: quantity },
  });
}
