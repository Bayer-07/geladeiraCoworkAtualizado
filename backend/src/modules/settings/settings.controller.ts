import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as settingsService from './settings.service';

const updateNotificationSettingsSchema = z.object({
  natyCampaignEnabled: z.boolean(),
});

export async function getNotifications(_req: Request, res: Response, next: NextFunction) {
  try {
    const settings = await settingsService.getNotificationSettings();
    res.json(settings);
  } catch (err) {
    next(err);
  }
}

export async function updateNotifications(req: Request, res: Response, next: NextFunction) {
  try {
    const data = updateNotificationSettingsSchema.parse(req.body);
    const settings = await settingsService.updateNotificationSettings(data);
    res.json(settings);
  } catch (err) {
    next(err);
  }
}
