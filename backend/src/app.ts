import express from 'express';
import cors from 'cors';
import path from 'path';
import { authRoutes } from './modules/auth/auth.routes';
import { usersRoutes } from './modules/users/users.routes';
import { categoriesRoutes } from './modules/categories/categories.routes';
import { productsRoutes } from './modules/products/products.routes';
import { salesRoutes } from './modules/sales/sales.routes';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes';
import { settingsRoutes } from './modules/settings/settings.routes';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const localOrigins = [
  'http://localhost',
  'http://localhost:80',
  'http://localhost:5173',
  'http://127.0.0.1',
  'http://127.0.0.1:80',
  'http://127.0.0.1:5173',
];

const privateNetworkOriginPattern = /^https?:\/\/(localhost|127\.0\.0\.1|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[0-1])(?:\.\d{1,3}){2})(?::\d+)?$/;

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes('*') || localOrigins.includes(origin) || allowedOrigins.includes(origin) || privateNetworkOriginPattern.test(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error('Origin ' + origin + ' not allowed by CORS'));
    },
  }),
);
app.use(express.json());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use('/categories', categoriesRoutes);
app.use('/products', productsRoutes);
app.use('/sales', salesRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/settings', settingsRoutes);

app.get('/health', (_req, res) => res.json({ ok: true }));

const frontendPath = path.join(process.cwd(), 'public');
const frontendIndex = path.join(frontendPath, 'index.html');

app.use(express.static(frontendPath));
app.get('*', (_req, res, next) => {
  res.sendFile(frontendIndex, (error) => {
    if (error) next();
  });
});

app.use(errorHandler);

export default app;
