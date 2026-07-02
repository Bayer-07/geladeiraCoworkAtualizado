import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export async function seed() {
  const existingAdmin = await prisma.admin.findFirst();
  if (existingAdmin) {
    console.log('Database already seeded, skipping...');
    return;
  }

  console.log('Seeding database...');

  const passwordHash = await bcrypt.hash(
    process.env.ADMIN_DEFAULT_PASSWORD || 'Naty@2025',
    10
  );

  await prisma.admin.create({
    data: {
      name: process.env.ADMIN_DEFAULT_NAME || 'Admin',
      email: process.env.ADMIN_DEFAULT_EMAIL || 'admin@naty.app',
      passwordHash,
    },
  });

  const [bebidas, salgados, doces, iogurtes] = await Promise.all([
    prisma.category.create({ data: { name: 'Bebidas' } }),
    prisma.category.create({ data: { name: 'Salgados' } }),
    prisma.category.create({ data: { name: 'Doces' } }),
    prisma.category.create({ data: { name: 'Iogurtes' } }),
  ]);

  await prisma.product.createMany({
    data: [
      { name: 'Água Mineral 500ml', price: 2.5, stockQuantity: 30, minimumStock: 10, categoryId: bebidas.id },
      { name: 'Refrigerante Lata 350ml', price: 4.0, stockQuantity: 24, minimumStock: 6, categoryId: bebidas.id },
      { name: 'Suco de Laranja 300ml', price: 5.0, stockQuantity: 15, minimumStock: 5, categoryId: bebidas.id },
      { name: 'Coxinha', price: 6.0, stockQuantity: 20, minimumStock: 5, categoryId: salgados.id },
      { name: 'Esfirra de Carne', price: 5.5, stockQuantity: 18, minimumStock: 5, categoryId: salgados.id },
      { name: 'Chocolate ao Leite', price: 3.5, stockQuantity: 25, minimumStock: 8, categoryId: doces.id },
      { name: 'Barra de Cereal', price: 4.0, stockQuantity: 20, minimumStock: 6, categoryId: doces.id },
      { name: 'Iogurte Natural 160g', price: 4.5, stockQuantity: 12, minimumStock: 4, categoryId: iogurtes.id },
    ],
  });

  await prisma.user.createMany({
    data: [
      { name: 'Ana Silva', phone: '(11) 99999-0001' },
      { name: 'Bruno Santos', phone: '(11) 99999-0002' },
      { name: 'Carla Oliveira', phone: '(11) 99999-0003' },
      { name: 'Diego Costa', phone: '(11) 99999-0004' },
      { name: 'Elena Martins', phone: '(11) 99999-0005' },
    ],
  });

  console.log('Database seeded successfully!');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
