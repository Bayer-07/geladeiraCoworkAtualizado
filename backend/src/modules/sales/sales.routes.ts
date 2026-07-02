import { Router } from 'express';
import * as salesController from './sales.controller';
import { authMiddleware } from '../../middlewares/auth';

export const salesRoutes = Router();

salesRoutes.get('/', authMiddleware, salesController.list);
salesRoutes.get('/:id', authMiddleware, salesController.getById);
salesRoutes.post('/', salesController.create);
