import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import { Sale, User } from '../../types';
import { salesApi, usersApi } from '../../services/api';

export default function AdminSales() {
  const navigate = useNavigate();
  const [sales, setSales] = useState<Sale[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    userId: '',
  });

  async function load() {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.userId) params.userId = filters.userId;
      const res = await salesApi.list(params);
      setSales(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    usersApi.list().then((res) => setUsers(res.data));
    load();
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Histórico de Compras</h1>

      {/* Filters */}
      <div className="card p-5 mb-6 flex flex-wrap gap-4 items-end">
        <div>
          <label className="label">Data inicial</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="input"
          />
        </div>
        <div>
          <label className="label">Data final</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="input"
          />
        </div>
        <div>
          <label className="label">Comprador</label>
          <select
            value={filters.userId}
            onChange={(e) => setFilters({ ...filters, userId: e.target.value })}
            className="input"
          >
            <option value="">Todos</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
        <button onClick={load} className="btn-primary flex items-center gap-2">
          <Search size={18} />
          Filtrar
        </button>
        <button
          onClick={() => {
            setFilters({ startDate: '', endDate: '', userId: '' });
            setTimeout(load, 0);
          }}
          className="btn-secondary"
        >
          Limpar
        </button>
      </div>

      {/* Summary */}
      {!loading && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="card p-4 text-center">
            <p className="text-gray-400 text-sm">Total de compras</p>
            <p className="text-2xl font-bold text-gray-800">{sales.length}</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-gray-400 text-sm">Valor total</p>
            <p className="text-2xl font-bold text-blue-600">
              R$ {sales.reduce((s, sale) => s + Number(sale.totalAmount), 0).toFixed(2).replace('.', ',')}
            </p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-gray-400 text-sm">Ticket médio</p>
            <p className="text-2xl font-bold text-gray-800">
              {sales.length > 0
                ? `R$ ${(sales.reduce((s, sale) => s + Number(sale.totalAmount), 0) / sales.length).toFixed(2).replace('.', ',')}`
                : 'R$ 0,00'}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">#</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Comprador</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Produtos</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Total</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Data</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sales.map((sale, idx) => (
                <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-gray-400 text-sm font-mono">
                    #{String(idx + 1).padStart(4, '0')}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-800">{sale.user?.name}</p>
                    {sale.user?.phone && <p className="text-gray-400 text-xs">{sale.user.phone}</p>}
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {sale.items?.length ?? 0} {(sale.items?.length ?? 0) === 1 ? 'item' : 'itens'}
                  </td>
                  <td className="px-6 py-4 font-bold text-blue-600">
                    R$ {Number(sale.totalAmount).toFixed(2).replace('.', ',')}
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-sm">
                    {new Date(sale.createdAt).toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => navigate(`/admin/sales/${sale.id}`)}
                      className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Eye size={18} className="text-blue-600" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {sales.length === 0 && (
            <div className="py-16 text-center text-gray-400">
              Nenhuma compra encontrada
            </div>
          )}
        </div>
      )}
    </div>
  );
}
