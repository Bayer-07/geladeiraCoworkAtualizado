import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as categoriesService from './categories.service';

const categorySchema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
});

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await categoriesService.findAll();
    res.json(categories);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = categorySchema.parse(req.body);
    const category = await categoriesService.create(data.name);
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = categorySchema.parse(req.body);
    const category = await categoriesService.update(req.params.id, data.name);
    res.json(category);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await categoriesService.remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function toggleActive(req: Request, res: Response, next: NextFunction) {
  try {
    const category = await categoriesService.toggleActive(req.params.id);
    res.json(category);
  } catch (err) {
    next(err);
  }
}
