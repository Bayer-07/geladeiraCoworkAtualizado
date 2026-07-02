import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import multer from 'multer';
import path from 'path';
import * as productsService from './products.service';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(process.cwd(), 'uploads'));
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).substring(2)}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Apenas imagens são permitidas'));
    }
  },
});

const productSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  price: z.coerce.number().nonnegative('Preço não pode ser negativo'),
  stockQuantity: z.coerce.number().int().nonnegative('Estoque não pode ser negativo'),
  minimumStock: z.coerce.number().int().nonnegative().default(5),
  categoryId: z.string().uuid('Categoria inválida'),
  imageUrl: z.string().optional(),
});

const stockSchema = z.object({
  quantity: z.number().int().nonnegative('Quantidade não pode ser negativa'),
});

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const activeOnly = req.query.active === 'true';
    const categoryId = req.query.categoryId as string | undefined;
    const products = await productsService.findAll({ activeOnly, categoryId });
    res.json(products);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productsService.findById(req.params.id);
    res.json(product);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl;
    const data = productSchema.parse(req.body);
    const product = await productsService.create({ ...data, imageUrl });
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const existing = await productsService.findById(req.params.id);
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl ?? existing.imageUrl;
    const data = productSchema.partial().parse(req.body);
    const product = await productsService.update(req.params.id, { ...data, imageUrl }, existing.imageUrl ?? undefined);
    res.json(product);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await productsService.remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function toggleActive(req: Request, res: Response, next: NextFunction) {
  try {
    const product = await productsService.toggleActive(req.params.id);
    res.json(product);
  } catch (err) {
    next(err);
  }
}

export async function updateStock(req: Request, res: Response, next: NextFunction) {
  try {
    const { quantity } = stockSchema.parse(req.body);
    const product = await productsService.updateStock(req.params.id, quantity);
    res.json(product);
  } catch (err) {
    next(err);
  }
}
