import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { salesApi } from '../../services/api';
import { SaleResponse } from '../../types';

export default function OrderSummary() {
  const navigate = useNavigate();
  const { state, totalAmount, clearCart } = useCart();
  const { selectedUser, items } = state;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!selectedUser || items.length === 0) {
    navigate('/');
    return null;
  }

  async function handleConfirm() {
    setLoading(true);
    setError('');
    try {
      const res = await salesApi.create({
        userId: selectedUser!.id,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      const data: SaleResponse = res.data;
      clearCart();
      navigate('/payment', { state: data });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        'Erro ao finalizar compra. Tente novamente.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-blue-600 text-white px-8 py-6 flex items-center gap-4 shadow-lg">
        <button onClick={() => navigate('/cart')} className="p-2 hover:bg-blue-500 rounded-lg">
          <ArrowLeft size={28} />
        </button>
        <h1 className="text-3xl font-bold">Resumo da Compra</h1>
      </header>

      <div className="max-w-3xl mx-auto w-full px-8 py-8 flex-1">
        {/* Buyer info */}
        <div className="card p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Comprador</h2>
          <div className="flex gap-8">
            <div>
              <p className="text-gray-400 text-sm">Nome</p>
              <p className="text-xl font-semibold text-gray-800">{selectedUser.name}</p>
            </div>
            {selectedUser.phone && (
              <div>
                <p className="text-gray-400 text-sm">Telefone</p>
                <p className="text-xl font-semibold text-gray-800">{selectedUser.phone}</p>
              </div>
            )}
          </div>
        </div>

        {/* Items */}
        <div className="card p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-700 mb-4">Produtos</h2>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div>
                  <p className="font-semibold text-gray-800">{item.name}</p>
                  <p className="text-gray-400 text-sm">
                    {item.quantity}x R$ {item.price.toFixed(2).replace('.', ',')}
                  </p>
                </div>
                <p className="font-bold text-gray-800">
                  R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                </p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between pt-4 mt-2">
            <p className="text-xl font-bold text-gray-700">Total</p>
            <p className="text-3xl font-bold text-blue-600">
              R$ {totalAmount.toFixed(2).replace('.', ',')}
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 px-5 py-4 rounded-xl mb-6 text-center font-medium">
            {error}
          </div>
        )}
      </div>

      <div className="bg-white border-t border-gray-200 px-8 py-6 shadow-xl">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate('/cart')} className="btn-secondary text-xl">
            Voltar
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="btn-primary text-xl px-12 flex items-center gap-3"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent" />
            ) : (
              <CheckCircle size={24} />
            )}
            {loading ? 'Processando...' : 'Confirmar e Pagar com Pix'}
          </button>
        </div>
      </div>
    </div>
  );
}
