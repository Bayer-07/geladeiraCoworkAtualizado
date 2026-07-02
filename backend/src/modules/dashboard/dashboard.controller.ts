import { Request, Response, NextFunction } from 'express';
import * as dashboardService from './dashboard.service';

export async function getDashboard(_req: Request, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getDashboardData();
    res.json(data);
  } catch (err) {
    next(err);
  }
}
