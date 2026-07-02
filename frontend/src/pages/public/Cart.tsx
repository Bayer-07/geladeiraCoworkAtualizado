import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { getImageUrl } from '../../services/api';

export default function Cart() {
  const navigate = useNavigate();
  const { state, updateQuantity, removeItem, totalAmount } = useCart();
  const { items, selectedUser } = state;

  if (!selectedUser) {
    navigate('/users');
    return null;
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <header className="bg-blue-600 text-white px-8 py-6 flex items-center gap-4 shadow-lg">
          <button onClick={() => navigate('/products')} className="p-2 hover:bg-blue-500 rounded-lg">
            <ArrowLeft size={28} />
          </button>
          <h1 className="text-3xl font-bold">Carrinho</h1>
        </header>
        <div className="flex-1 flex flex-col items-center justify-center gap-6 text-gray-400">
          <ShoppingBag size={80} />
          <p className="text-2xl font-semibold">Carrinho vazio</p>
          <button onClick={() => navigate('/products')} className="btn-primary text-xl">
            Adicionar Produtos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-blue-600 text-white px-8 py-6 flex items-center gap-4 shadow-lg">
        <button onClick={() => navigate('/products')} className="p-2 hover:bg-blue-500 rounded-lg">
          <ArrowLeft size={28} />
        </button>
        <div>
          <h1 className="text-3xl font-bold">Carrinho</h1>
          <p className="text-blue-100 text-sm">{selectedUser.name}</p>
        </div>
      </header>

      <div className="max-w-4xl mx-auto w-full px-8 py-8 flex-1">
        <div className="space-y-4">
          {items.map((item) => {
            const imgUrl = getImageUrl(item.imageUrl);
            return (
              <div key={item.productId} className="card p-5 flex items-center gap-5">
                <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                  {imgUrl ? (
                    <img src={imgUrl} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-blue-300">
                      {item.name.charAt(0)}
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <h3 className="font-bold text-gray-800 text-lg">{item.name}</h3>
                  <p className="text-blue-600 font-semibold">
                    R$ {item.price.toFixed(2).replace('.', ',')} un.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="w-10 h-10 bg-gray-100 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors"
                  >
                    <Minus size={18} className="text-gray-600" />
                  </button>
                  <span className="text-xl font-bold w-8 text-center">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    disabled={item.quantity >= item.stockQuantity}
                    className="w-10 h-10 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center justify-center transition-colors disabled:opacity-40"
                  >
                    <Plus size={18} className="text-white" />
                  </button>
                </div>

                <div className="text-right min-w-[100px]">
                  <p className="font-bold text-gray-800 text-lg">
                    R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                  </p>
                </div>

                <button
                  onClick={() => removeItem(item.productId)}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={20} className="text-red-500" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white border-t border-gray-200 px-8 py-6 shadow-xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-gray-500">{items.length} {items.length === 1 ? 'produto' : 'produtos'}</p>
            <p className="text-3xl font-bold text-gray-800">
              Total: R$ {totalAmount.toFixed(2).replace('.', ',')}
            </p>
          </div>
          <div className="flex gap-4">
            <button onClick={() => navigate('/products')} className="btn-secondary text-xl">
              + Produtos
            </button>
            <button
              onClick={() => navigate('/order-summary')}
              className="btn-primary text-xl px-10"
            >
              Finalizar Compra
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
