import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../prisma';
import { AppError } from '../../middlewares/errorHandler';

export async function login(email: string, password: string) {
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) throw new AppError('Credenciais inválidas', 401);

  const valid = await bcrypt.compare(password, admin.passwordHash);
  if (!valid) throw new AppError('Credenciais inválidas', 401);

  const token = jwt.sign(
    { adminId: admin.id },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' } as jwt.SignOptions
  );

  return {
    token,
    admin: { id: admin.id, name: admin.name, email: admin.email },
  };
}

export async function getMe(adminId: string) {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin) throw new AppError('Admin não encontrado', 404);
  return { id: admin.id, name: admin.name, email: admin.email };
}
