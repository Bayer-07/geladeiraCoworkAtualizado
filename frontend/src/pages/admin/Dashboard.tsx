import React, { useEffect, useState } from 'react';
import { ShoppingBag, DollarSign, Package, AlertTriangle } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { dashboardApi } from '../../services/api';
import { DashboardData } from '../../types';

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="card p-6 flex items-center gap-5">
      <div className={`p-4 rounded-xl ${color}`}>
        <Icon size={28} className="text-white" />
      </div>
      <div>
        <p className="text-gray-500 text-sm">{label}</p>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .get()
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!data) return null;

  const chartData = data.salesByDay.map((d) => ({
    day: new Date(d.date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }),
    vendas: d.count,
    total: d.total,
  }));

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard</h1>

      <div className="grid grid-cols-4 gap-5 mb-8">
        <StatCard
          icon={ShoppingBag}
          label="Compras (7 dias)"
          value={String(data.totalSalesLast7Days)}
          color="bg-blue-500"
        />
        <StatCard
          icon={DollarSign}
          label="Faturamento (7 dias)"
          value={`R$ ${data.totalAmountLast7Days.toFixed(2).replace('.', ',')}`}
          color="bg-green-500"
        />
        <StatCard
          icon={Package}
          label="Produtos c/ estoque baixo"
          value={String(data.lowStockProducts.length)}
          color={data.lowStockProducts.length > 0 ? 'bg-orange-500' : 'bg-gray-400'}
        />
        <StatCard
          icon={AlertTriangle}
          label="Média por compra"
          value={
            data.totalSalesLast7Days > 0
              ? `R$ ${(data.totalAmountLast7Days / data.totalSalesLast7Days).toFixed(2).replace('.', ',')}`
              : 'R$ 0,00'
          }
          color="bg-purple-500"
        />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Sales chart */}
        <div className="col-span-2 card p-6">
          <h2 className="text-xl font-bold text-gray-700 mb-6">Vendas nos últimos 7 dias</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis
                dataKey="day"
                axisLine={{ stroke: '#334155' }}
                tickLine={{ stroke: '#334155' }}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
              />
              <YAxis
                yAxisId="left"
                axisLine={{ stroke: '#334155' }}
                tickLine={{ stroke: '#334155' }}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                axisLine={{ stroke: '#334155' }}
                tickLine={{ stroke: '#334155' }}
                tick={{ fontSize: 12, fill: '#94a3b8' }}
                tickFormatter={(v) => `R$${v}`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(37, 99, 235, 0.12)' }}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                  boxShadow: '0 18px 40px rgba(0, 0, 0, 0.35)',
                  color: '#e2e8f0',
                }}
                labelStyle={{ color: '#f8fafc', fontWeight: 700, marginBottom: 8 }}
                itemStyle={{ color: '#cbd5e1' }}
                formatter={(value, name) =>
                  name === 'total'
                    ? [`R$ ${Number(value).toFixed(2).replace('.', ',')}`, 'Total']
                    : [value, 'Vendas']
                }
              />
              <Bar yAxisId="left" dataKey="vendas" fill="#3b82f6" radius={[4, 4, 0, 0]} name="vendas" />
              <Bar yAxisId="right" dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} name="total" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Low stock */}
        <div className="card p-6">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Estoque Baixo</h2>
          {data.lowStockProducts.length === 0 ? (
            <p className="text-gray-400 text-sm">Nenhum produto com estoque baixo</p>
          ) : (
            <div className="space-y-3">
              {data.lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <p className="font-semibold text-gray-700 text-sm">{p.name}</p>
                    <p className="text-gray-400 text-xs">{p.category?.name}</p>
                  </div>
                  <span
                    className={`font-bold text-sm px-2 py-1 rounded-lg ${
                      p.stockQuantity === 0
                        ? 'bg-red-100 text-red-600'
                        : 'bg-orange-100 text-orange-600'
                    }`}
                  >
                    {p.stockQuantity} un.
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top products */}
        {data.topProducts.length > 0 && (
          <div className="col-span-3 card p-6">
            <h2 className="text-xl font-bold text-gray-700 mb-4">Produtos Mais Vendidos</h2>
            <div className="grid grid-cols-5 gap-4">
              {data.topProducts.map(({ product, totalSold }, idx) => (
                <div key={product?.id || idx} className="text-center p-4 bg-gray-50 rounded-xl">
                  <p className="text-3xl font-bold text-blue-600 mb-1">{idx + 1}º</p>
                  <p className="font-semibold text-gray-700 text-sm">{product?.name}</p>
                  <p className="text-gray-400 text-xs mt-1">{totalSold} vendidos</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
