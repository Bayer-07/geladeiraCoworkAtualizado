import { Router } from 'express';
import * as dashboardController from './dashboard.controller';
import { authMiddleware } from '../../middlewares/auth';

export const dashboardRoutes = Router();

dashboardRoutes.get('/', authMiddleware, dashboardController.getDashboard);
