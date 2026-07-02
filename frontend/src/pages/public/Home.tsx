import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, ShoppingCart } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';

export default function Home() {
  const navigate = useNavigate();
  const { clearCart } = useCart();

  function handleStartPurchase() {
    clearCart();
    navigate('/users');
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090b10] text-white">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-blue-600" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(37,99,235,0.18),transparent_34%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-6 sm:px-8">
        <header className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-400">Naty.app</p>
            <p className="mt-1 text-lg font-bold text-white">Geladeira Interna</p>
          </div>

          <button
            onClick={() => navigate('/admin/login')}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <Settings size={16} />
            <span className="hidden sm:inline">Área Admin</span>
          </button>
        </header>

        <section className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-xl text-center">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-lg bg-blue-600 text-white shadow-xl shadow-blue-950/40 ring-1 ring-white/10">
              <ShoppingCart size={38} />
            </div>

            <h1 className="mt-8 text-4xl font-black leading-tight text-white sm:text-5xl">
              O que você quer comprar?
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg leading-7 text-slate-400">
              Selecione seu nome e escolha os produtos.
            </p>

            <button
              onClick={handleStartPurchase}
              className="mt-10 inline-flex min-h-20 w-full max-w-sm items-center justify-center gap-3 rounded-lg bg-blue-600 px-8 text-2xl font-bold text-white shadow-2xl shadow-blue-950/40 transition hover:bg-blue-500 active:translate-y-px"
            >
              <ShoppingCart size={30} />
              Fazer Compra
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
