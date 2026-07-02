import prisma from '../../prisma';

export async function getDashboardData() {
  const now = new Date();
  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [salesLast7Days, allActiveProducts, topProductsRaw] = await Promise.all([
    prisma.sale.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      include: { items: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.product.findMany({
      where: { active: true },
      include: { category: true },
      orderBy: { stockQuantity: 'asc' },
    }),
    prisma.saleItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
  ]);

  const actualLowStock = allActiveProducts.filter(
    (p) => p.stockQuantity <= p.minimumStock
  );

  const totalSalesLast7Days = salesLast7Days.length;
  const totalAmountLast7Days = salesLast7Days.reduce(
    (sum, sale) => sum + Number(sale.totalAmount),
    0
  );

  const salesByDay: Record<string, { count: number; total: number }> = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(sevenDaysAgo);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().split('T')[0];
    salesByDay[key] = { count: 0, total: 0 };
  }

  for (const sale of salesLast7Days) {
    const key = sale.createdAt.toISOString().split('T')[0];
    if (salesByDay[key]) {
      salesByDay[key].count++;
      salesByDay[key].total += Number(sale.totalAmount);
    }
  }

  const salesByDayArray = Object.entries(salesByDay).map(([date, data]) => ({
    date,
    count: data.count,
    total: data.total,
  }));

  const topProductIds = topProductsRaw.map((r) => r.productId);
  const topProductDetails = await prisma.product.findMany({
    where: { id: { in: topProductIds } },
    include: { category: true },
  });

  const topProducts = topProductsRaw.map((r) => ({
    product: topProductDetails.find((p) => p.id === r.productId)!,
    totalSold: r._sum.quantity || 0,
  })).filter((r) => r.product);

  return {
    totalSalesLast7Days,
    totalAmountLast7Days,
    lowStockProducts: actualLowStock,
    salesByDay: salesByDayArray,
    topProducts,
  };
}
