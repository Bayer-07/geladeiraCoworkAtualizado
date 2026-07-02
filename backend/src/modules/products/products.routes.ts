import { Router } from 'express';
import * as productsController from './products.controller';
import { authMiddleware } from '../../middlewares/auth';

export const productsRoutes = Router();

productsRoutes.get('/', productsController.list);
productsRoutes.get('/:id', productsController.getById);
productsRoutes.post(
  '/',
  authMiddleware,
  productsController.upload.single('image'),
  productsController.create
);
productsRoutes.put(
  '/:id',
  authMiddleware,
  productsController.upload.single('image'),
  productsController.update
);
productsRoutes.delete('/:id', authMiddleware, productsController.remove);
productsRoutes.patch('/:id/toggle-active', authMiddleware, productsController.toggleActive);
productsRoutes.patch('/:id/stock', authMiddleware, productsController.updateStock);
