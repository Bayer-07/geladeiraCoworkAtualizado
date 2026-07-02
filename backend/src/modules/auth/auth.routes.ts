import { Router } from 'express';
import * as authController from './auth.controller';
import { authMiddleware } from '../../middlewares/auth';

export const authRoutes = Router();

authRoutes.post('/login', authController.login);
authRoutes.get('/me', authMiddleware, authController.getMe);
