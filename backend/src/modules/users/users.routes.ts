import { Router } from 'express';
import * as usersController from './users.controller';
import { authMiddleware } from '../../middlewares/auth';

export const usersRoutes = Router();

usersRoutes.get('/', usersController.list);
usersRoutes.get('/:id', usersController.getById);
usersRoutes.post('/', authMiddleware, usersController.create);
usersRoutes.put('/:id', authMiddleware, usersController.update);
usersRoutes.delete('/:id', authMiddleware, usersController.remove);
usersRoutes.patch('/:id/toggle-active', authMiddleware, usersController.toggleActive);
