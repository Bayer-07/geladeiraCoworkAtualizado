import prisma from '../../prisma';
import { AppError } from '../../middlewares/errorHandler';

export async function findAll(activeOnly = false) {
  return prisma.user.findMany({
    where: activeOnly ? { active: true } : undefined,
    orderBy: { name: 'asc' },
  });
}

export async function findById(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError('Usuário não encontrado', 404);
  return user;
}

export async function create(name: string, phone?: string) {
  return prisma.user.create({ data: { name, phone } });
}

export async function update(id: string, name: string, phone?: string) {
  await findById(id);
  return prisma.user.update({ where: { id }, data: { name, phone } });
}

export async function remove(id: string) {
  await findById(id);
  const hasSales = await prisma.sale.findFirst({ where: { userId: id } });
  if (hasSales) throw new AppError('Usuário possui compras registradas e não pode ser excluído', 400);
  return prisma.user.delete({ where: { id } });
}

export async function toggleActive(id: string) {
  const user = await findById(id);
  return prisma.user.update({ where: { id }, data: { active: !user.active } });
}
