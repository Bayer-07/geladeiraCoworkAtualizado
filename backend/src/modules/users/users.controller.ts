import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as usersService from './users.service';

const userSchema = z.object({
  name: z.string().min(1, 'Nome obrigatório'),
  phone: z.string().optional(),
});

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const activeOnly = req.query.active === 'true';
    const users = await usersService.findAll(activeOnly);
    res.json(users);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.findById(req.params.id);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = userSchema.parse(req.body);
    const user = await usersService.create(data.name, data.phone);
    res.status(201).json(user);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = userSchema.parse(req.body);
    const user = await usersService.update(req.params.id, data.name, data.phone);
    res.json(user);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await usersService.remove(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function toggleActive(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await usersService.toggleActive(req.params.id);
    res.json(user);
  } catch (err) {
    next(err);
  }
}
