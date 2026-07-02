import prisma from '../../prisma';
import { AppError } from '../../middlewares/errorHandler';

export async function findAll() {
  return prisma.category.findMany({ orderBy: { name: 'asc' } });
}

export async function findById(id: string) {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new AppError('Categoria não encontrada', 404);
  return category;
}

export async function create(name: string) {
  return prisma.category.create({ data: { name } });
}

export async function update(id: string, name: string) {
  await findById(id);
  return prisma.category.update({ where: { id }, data: { name } });
}

export async function remove(id: string) {
  await findById(id);
  const hasProducts = await prisma.product.findFirst({ where: { categoryId: id } });
  if (hasProducts) throw new AppError('Categoria possui produtos vinculados e não pode ser excluída', 400);
  return prisma.category.delete({ where: { id } });
}

export async function toggleActive(id: string) {
  const category = await findById(id);
  return prisma.category.update({ where: { id }, data: { active: !category.active } });
}
