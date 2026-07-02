import { Router } from 'express';
import * as categoriesController from './categories.controller';
import { authMiddleware } from '../../middlewares/auth';

export const categoriesRoutes = Router();

categoriesRoutes.get('/', categoriesController.list);
categoriesRoutes.post('/', authMiddleware, categoriesController.create);
categoriesRoutes.put('/:id', authMiddleware, categoriesController.update);
categoriesRoutes.delete('/:id', authMiddleware, categoriesController.remove);
categoriesRoutes.patch('/:id/toggle-active', authMiddleware, categoriesController.toggleActive);
