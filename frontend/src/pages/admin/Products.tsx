import React, { useEffect, useState, useRef } from 'react';
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight, X, Package } from 'lucide-react';
import { Product, Category } from '../../types';
import { productsApi, categoriesApi, getImageUrl } from '../../services/api';

interface FormData {
  name: string;
  price: string;
  stockQuantity: string;
  minimumStock: string;
  categoryId: string;
  imageUrl: string;
}

const defaultForm: FormData = {
  name: '',
  price: '',
  stockQuantity: '0',
  minimumStock: '5',
  categoryId: '',
  imageUrl: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showStockModal, setShowStockModal] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<FormData>(defaultForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [newStock, setNewStock] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function load() {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([productsApi.list(), categoriesApi.list()]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setEditingProduct(null);
    setFormData(defaultForm);
    setImageFile(null);
    setImagePreview('');
    setError('');
    setShowForm(true);
  }

  function openEdit(product: Product) {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: String(Number(product.price)),
      stockQuantity: String(product.stockQuantity),
      minimumStock: String(product.minimumStock),
      categoryId: product.categoryId,
      imageUrl: product.imageUrl || '',
    });
    setImageFile(null);
    setImagePreview(getImageUrl(product.imageUrl));
    setError('');
    setShowForm(true);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('name', formData.name);
      fd.append('price', formData.price);
      fd.append('stockQuantity', formData.stockQuantity);
      fd.append('minimumStock', formData.minimumStock);
      fd.append('categoryId', formData.categoryId);
      if (imageFile) {
        fd.append('image', imageFile);
      } else if (formData.imageUrl) {
        fd.append('imageUrl', formData.imageUrl);
      }

      if (editingProduct) {
        await productsApi.update(editingProduct.id, fd);
      } else {
        await productsApi.create(fd);
      }
      setShowForm(false);
      load();
    } catch (err: unknown) {
      setError((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(id: string) {
    await productsApi.toggleActive(id);
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm('Excluir produto?')) return;
    try {
      await productsApi.remove(id);
      load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Não foi possível excluir');
    }
  }

  async function handleUpdateStock() {
    if (!showStockModal) return;
    try {
      await productsApi.updateStock(showStockModal.id, Number(newStock));
      setShowStockModal(null);
      load();
    } catch (err: unknown) {
      alert((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro');
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Produtos</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <Plus size={20} />
          Novo Produto
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600 w-16">Foto</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Nome</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Categoria</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Preço</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Estoque</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product) => {
                const imgUrl = getImageUrl(product.imageUrl);
                const lowStock = product.stockQuantity <= product.minimumStock;
                return (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                        {imgUrl ? (
                          <img src={imgUrl} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          <Package size={20} className="text-gray-300" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-800">{product.name}</td>
                    <td className="px-6 py-4 text-gray-500">{product.category?.name}</td>
                    <td className="px-6 py-4 font-semibold text-blue-600">
                      R$ {Number(product.price).toFixed(2).replace('.', ',')}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => { setShowStockModal(product); setNewStock(String(product.stockQuantity)); }}
                        className={`font-semibold px-3 py-1 rounded-lg text-sm hover:opacity-80 transition-opacity ${
                          product.stockQuantity === 0
                            ? 'bg-red-100 text-red-600'
                            : lowStock
                            ? 'bg-orange-100 text-orange-600'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {product.stockQuantity} un.
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${product.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                        {product.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleToggle(product.id)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                          {product.active ? <ToggleRight size={20} className="text-green-500" /> : <ToggleLeft size={20} className="text-gray-400" />}
                        </button>
                        <button onClick={() => openEdit(product)} className="p-2 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit2 size={18} className="text-blue-600" />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 size={18} className="text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Product form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 my-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingProduct ? 'Editar Produto' : 'Novo Produto'}
              </h2>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              {/* Image */}
              <div>
                <label className="label">Foto</label>
                <div className="flex items-center gap-4">
                  <div
                    className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center cursor-pointer hover:bg-gray-200 transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <Package size={28} className="text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1 space-y-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn-secondary w-full text-sm py-2"
                    >
                      Fazer upload
                    </button>
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => { setFormData({ ...formData, imageUrl: e.target.value }); if (!imageFile) setImagePreview(e.target.value); }}
                      className="input text-sm"
                      placeholder="Ou cole uma URL"
                    />
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="label">Nome *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">Preço (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="label">Categoria *</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="input"
                    required
                  >
                    <option value="">Selecione...</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Estoque inicial</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Estoque mínimo</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minimumStock}
                    onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })}
                    className="input"
                  />
                </div>
              </div>

              {error && <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock update modal */}
      {showStockModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Atualizar Estoque</h2>
              <button onClick={() => setShowStockModal(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <p className="text-gray-500 mb-4">{showStockModal.name}</p>
            <input
              type="number"
              min="0"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              className="input mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button onClick={() => setShowStockModal(null)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={handleUpdateStock} className="btn-primary flex-1">Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
