import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Copy, CheckCheck, Home } from 'lucide-react';
import { SaleResponse } from '../../types';
import { useCart } from '../../contexts/CartContext';

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const data = location.state as SaleResponse | null;
  const { clearCart } = useCart();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!data) return;

    const timeout = window.setTimeout(() => {
      clearCart();
      navigate('/', { replace: true });
    }, 5 * 60 * 1000);

    return () => window.clearTimeout(timeout);
  }, [clearCart, data, navigate]);

  if (!data) {
    navigate('/');
    return null;
  }

  const total = Number(data.sale.totalAmount);

  function handleBackHome() {
    clearCart();
    navigate('/', { replace: true });
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(data!.pixCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex flex-col items-center justify-center px-8">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex bg-green-100 rounded-full p-5 mb-4">
            <CheckCheck size={52} className="text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Compra Registrada!</h1>
          <p className="text-xl text-gray-500">
            Escaneie o QR Code ou copie o código Pix para pagar
          </p>
        </div>

        <div className="card p-8 text-center">
          <p className="text-gray-500 text-lg mb-2">Valor a pagar</p>
          <p className="text-5xl font-bold text-blue-600 mb-8">
            R$ {total.toFixed(2).replace('.', ',')}
          </p>

          {data.pixQRCode && (
            <div className="flex justify-center mb-8">
              <div className="p-4 bg-white border-2 border-gray-200 rounded-2xl inline-block">
                <img
                  src={data.pixQRCode}
                  alt="QR Code Pix"
                  className="w-64 h-64"
                />
              </div>
            </div>
          )}

          <p className="text-gray-500 text-sm mb-3">Pix copia e cola</p>
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-600 break-all text-left font-mono mb-4">
            {data.pixCode}
          </div>

          <button
            onClick={handleCopy}
            className={`w-full py-4 rounded-xl font-bold text-xl flex items-center justify-center gap-3 transition-all ${
              copied
                ? 'bg-green-600 text-white'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {copied ? (
              <>
                <CheckCheck size={24} />
                Copiado!
              </>
            ) : (
              <>
                <Copy size={24} />
                Copiar Código Pix
              </>
            )}
          </button>
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-400 mb-4 text-lg">
            Após realizar o pagamento, clique no botão abaixo
          </p>
          <button
            onClick={handleBackHome}
            className="btn-secondary text-xl flex items-center gap-3 mx-auto"
          >
            <Home size={24} />
            Voltar ao Início
          </button>
        </div>
      </div>
    </div>
  );
}
