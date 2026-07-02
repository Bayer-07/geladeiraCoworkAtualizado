import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Sale } from '../../types';
import { salesApi } from '../../services/api';

export default function SaleDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [sale, setSale] = useState<Sale | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    salesApi
      .getById(id)
      .then((res) => setSale(res.data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!sale) {
    return (
      <div className="p-8 text-center text-gray-500">Compra não encontrada</div>
    );
  }

  return (
    <div className="p-8 max-w-3xl">
      <button
        onClick={() => navigate('/admin/sales')}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ArrowLeft size={20} />
        Voltar ao histórico
      </button>

      <h1 className="text-3xl font-bold text-gray-800 mb-8">Detalhes da Compra</h1>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4">Comprador</h2>
          <p className="text-xl font-semibold text-gray-800">{sale.user?.name}</p>
          {sale.user?.phone && <p className="text-gray-500 mt-1">{sale.user.phone}</p>}
        </div>
        <div className="card p-6">
          <h2 className="text-lg font-bold text-gray-700 mb-4">Informações</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">ID</span>
              <span className="text-gray-700 text-sm font-mono">{sale.id.substring(0, 8)}...</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">Data</span>
              <span className="text-gray-700 text-sm">
                {new Date(sale.createdAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-700 mb-4">Produtos</h2>
        <div className="space-y-3">
          {sale.items?.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
              <div>
                <p className="font-medium text-gray-800">{item.product?.name}</p>
                <p className="text-gray-400 text-sm">
                  {item.quantity}x R$ {Number(item.unitPrice).toFixed(2).replace('.', ',')}
                </p>
              </div>
              <p className="font-bold text-gray-700">
                R$ {Number(item.subtotal).toFixed(2).replace('.', ',')}
              </p>
            </div>
          ))}
        </div>
        <div className="flex justify-between items-center pt-4 mt-2 border-t border-gray-200">
          <p className="text-xl font-bold text-gray-700">Total</p>
          <p className="text-2xl font-bold text-blue-600">
            R$ {Number(sale.totalAmount).toFixed(2).replace('.', ',')}
          </p>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-bold text-gray-700 mb-3">Código Pix</h2>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs text-gray-600 break-all font-mono">
          {sale.pixCode}
        </div>
      </div>
    </div>
  );
}
