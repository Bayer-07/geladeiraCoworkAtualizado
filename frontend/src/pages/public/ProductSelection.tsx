import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Plus, Minus } from 'lucide-react';
import { Product, Category } from '../../types';
import { productsApi, categoriesApi, getImageUrl } from '../../services/api';
import { useCart } from '../../contexts/CartContext';

export default function ProductSelection() {
  const navigate = useNavigate();
  const { state, addItem, updateQuantity, totalItems, totalAmount } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!state.selectedUser) {
      navigate('/users');
      return;
    }
    Promise.all([
      productsApi.list({ active: true }),
      categoriesApi.list(),
    ])
      .then(([prodRes, catRes]) => {
        setProducts(prodRes.data);
        setCategories(catRes.data.filter((c: Category) => c.active));
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredProducts =
    selectedCategory === 'all'
      ? products
      : products.filter((p) => p.categoryId === selectedCategory);

  function getCartQty(productId: string) {
    return state.items.find((i) => i.productId === productId)?.quantity ?? 0;
  }

  function handleAdd(product: Product) {
    addItem({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1,
      imageUrl: product.imageUrl ?? undefined,
      stockQuantity: product.stockQuantity,
    });
  }

  function handleIncrease(product: Product) {
    const current = getCartQty(product.id);
    if (current < product.stockQuantity) {
      updateQuantity(product.id, current + 1);
    }
  }

  function handleDecrease(productId: string) {
    const current = getCartQty(productId);
    updateQuantity(productId, current - 1);
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-blue-600 text-white px-8 py-5 flex items-center justify-between shadow-lg sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/users')}
            className="p-2 hover:bg-blue-500 rounded-lg transition-colors"
          >
            <ArrowLeft size={26} />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Escolha os produtos</h1>
            <p className="text-blue-100 text-sm">Olá, {state.selectedUser?.name}!</p>
          </div>
        </div>

        {totalItems > 0 && (
          <button
            onClick={() => navigate('/cart')}
            className="flex items-center gap-3 bg-white text-blue-700 font-bold text-lg px-6 py-3 rounded-xl hover:bg-blue-50 transition-colors relative"
          >
            <ShoppingCart size={24} />
            <span className="hidden sm:inline">Carrinho</span>
            <span className="bg-blue-600 text-white text-sm rounded-full w-6 h-6 flex items-center justify-center font-bold">
              {totalItems}
            </span>
            <span className="font-bold">
              R$ {totalAmount.toFixed(2).replace('.', ',')}
            </span>
          </button>
        )}
      </header>

      {/* Category tabs */}
      <div className="bg-white border-b border-gray-200 px-8 py-4 flex gap-3 overflow-x-auto sticky top-[73px] z-10">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-5 py-2 rounded-full font-semibold text-sm whitespace-nowrap transition-colors ${
            selectedCategory === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Todos
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-5 py-2 rounded-full font-semibold text-sm whitespace-nowrap transition-colors ${
              selectedCategory === cat.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="flex-1 max-w-7xl mx-auto w-full px-8 py-8">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : (
          <div className="grid grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const cartQty = getCartQty(product.id);
              const outOfStock = product.stockQuantity === 0;
              const imgUrl = getImageUrl(product.imageUrl);

              return (
                <div
                  key={product.id}
                  className={`card overflow-hidden flex flex-col transition-all ${
                    outOfStock ? 'opacity-60' : 'hover:shadow-lg'
                  }`}
                >
                  <div className="h-44 bg-gray-100 flex items-center justify-center overflow-hidden">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center w-full h-full bg-blue-50 text-blue-300 text-5xl font-bold">
                        {product.name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="font-bold text-gray-800 text-lg leading-tight mb-1">
                      {product.name}
                    </h3>
                    <p className="text-gray-400 text-sm mb-3">{product.category?.name}</p>
                    <p className="text-blue-600 font-bold text-2xl mb-3">
                      R$ {Number(product.price).toFixed(2).replace('.', ',')}
                    </p>

                    {outOfStock ? (
                      <div className="bg-red-50 text-red-500 text-center py-2 rounded-lg text-sm font-semibold mt-auto">
                        Sem estoque
                      </div>
                    ) : cartQty === 0 ? (
                      <button
                        onClick={() => handleAdd(product)}
                        className="btn-primary mt-auto flex items-center justify-center gap-2"
                      >
                        <Plus size={20} />
                        Adicionar
                      </button>
                    ) : (
                      <div className="flex items-center justify-between mt-auto bg-blue-50 rounded-xl p-2">
                        <button
                          onClick={() => handleDecrease(product.id)}
                          className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm hover:bg-red-50 transition-colors"
                        >
                          <Minus size={18} className="text-red-500" />
                        </button>
                        <span className="font-bold text-xl text-blue-700">{cartQty}</span>
                        <button
                          onClick={() => handleIncrease(product)}
                          disabled={cartQty >= product.stockQuantity}
                          className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm hover:bg-blue-700 transition-colors disabled:opacity-40"
                        >
                          <Plus size={18} className="text-white" />
                        </button>
                      </div>
                    )}

                    <p className="text-gray-400 text-xs mt-2 text-center">
                      {product.stockQuantity} em estoque
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {totalItems > 0 && (
        <div className="sticky bottom-0 bg-white border-t border-gray-200 px-8 py-5 flex items-center justify-between shadow-xl">
          <div>
            <p className="text-gray-500 text-sm">{totalItems} {totalItems === 1 ? 'item' : 'itens'}</p>
            <p className="text-2xl font-bold text-gray-800">
              Total: R$ {totalAmount.toFixed(2).replace('.', ',')}
            </p>
          </div>
          <button
            onClick={() => navigate('/cart')}
            className="btn-primary text-xl px-10 py-4 flex items-center gap-3"
          >
            <ShoppingCart size={24} />
            Ver Carrinho
          </button>
        </div>
      )}
    </div>
  );
}
