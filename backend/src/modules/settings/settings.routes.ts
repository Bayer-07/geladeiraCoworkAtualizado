import { Router } from 'express';
import { authMiddleware } from '../../middlewares/auth';
import * as settingsController from './settings.controller';

export const settingsRoutes = Router();

settingsRoutes.get('/notifications', authMiddleware, settingsController.getNotifications);
settingsRoutes.put('/notifications', authMiddleware, settingsController.updateNotifications);
