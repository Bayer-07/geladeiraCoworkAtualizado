import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { User as UserType } from '../../types';
import { usersApi } from '../../services/api';
import { useCart } from '../../contexts/CartContext';

export default function UserSelection() {
  const navigate = useNavigate();
  const { setUser } = useCart();
  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    usersApi
      .list(true)
      .then((res) => setUsers(res.data))
      .catch(() => setError('Erro ao carregar usuários'))
      .finally(() => setLoading(false));
  }, []);

  function getInitial(name: string) {
    return name.trim().charAt(0).toUpperCase();
  }

  function handleSelect(user: UserType) {
    setUser(user);
    navigate('/products');
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-blue-600 text-white px-8 py-6 flex items-center gap-4 shadow-lg">
        <button
          onClick={() => navigate('/')}
          className="p-2 hover:bg-blue-500 rounded-lg transition-colors"
        >
          <ArrowLeft size={28} />
        </button>
        <h1 className="text-3xl font-bold">Quem é você?</h1>
      </header>

      <div className="max-w-6xl mx-auto px-8 py-12">
        <p className="text-2xl text-gray-600 text-center mb-10">
          Selecione seu nome para continuar
        </p>

        {loading && (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent" />
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 px-6 py-4 rounded-xl text-center text-xl">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {users.map((user) => (
            <button
              key={user.id}
              onClick={() => handleSelect(user)}
              className="card flex items-center gap-4 p-5 text-left transition-all duration-150 hover:border-blue-500 hover:bg-blue-950/20 active:scale-[0.99]"
            >
              <div className="grid h-14 w-14 flex-shrink-0 place-items-center rounded-full bg-blue-600 text-xl font-black text-white shadow-lg shadow-blue-950/30">
                {getInitial(user.name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-lg font-bold text-gray-800">{user.name}</p>
                {user.phone && (
                  <p className="mt-1 truncate text-sm text-gray-500">{user.phone}</p>
                )}
              </div>
            </button>
          ))}
        </div>

        {!loading && !error && users.length === 0 && (
          <div className="text-center py-20 text-gray-500 text-xl">
            Nenhum usuário cadastrado. Contate o administrador.
          </div>
        )}
      </div>
    </div>
  );
}
