import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as salesService from './sales.service';

const createSaleSchema = z.object({
  userId: z.string().uuid('Usuário inválido'),
  items: z.array(
    z.object({
      productId: z.string().uuid('Produto inválido'),
      quantity: z.number().int().positive('Quantidade deve ser positiva'),
    })
  ).min(1, 'Carrinho vazio'),
});

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const { startDate, endDate, userId, productId } = req.query as Record<string, string>;
    const sales = await salesService.findAll({ startDate, endDate, userId, productId });
    res.json(sales);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const sale = await salesService.findById(req.params.id);
    res.json(sale);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createSaleSchema.parse(req.body);
    const result = await salesService.createSale(data.userId, data.items);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}
