import React, { useEffect, useState } from 'react';
import { Bell, Loader2, Save } from 'lucide-react';
import { settingsApi } from '../../services/api';
import { NotificationSettings } from '../../types';

export default function Settings() {
  const [settings, setSettings] = useState<NotificationSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    settingsApi
      .getNotifications()
      .then((res) => setSettings(res.data))
      .catch(() => setError('Erro ao carregar configurações'))
      .finally(() => setLoading(false));
  }, []);

  async function handleToggle() {
    if (!settings || saving) return;

    const nextSettings = {
      natyCampaignEnabled: !settings.natyCampaignEnabled,
    };

    setSaving(true);
    setSaved(false);
    setError('');

    try {
      const response = await settingsApi.updateNotifications(nextSettings);
      setSettings(response.data);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2000);
    } catch {
      setError('Erro ao salvar configuração');
    } finally {
      setSaving(false);
    }
  }

  const enabled = settings?.natyCampaignEnabled ?? false;
  const switchClass = 'relative h-8 w-14 flex-shrink-0 rounded-full transition-colors disabled:opacity-60 ' + (enabled ? 'bg-blue-600' : 'bg-gray-700');
  const knobClass = 'absolute top-1 h-6 w-6 rounded-full bg-white transition-transform ' + (enabled ? 'translate-x-7' : 'translate-x-1');

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-3xl font-bold text-gray-800 mb-8">Configurações</h1>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <div className="card p-6">
          <div className="flex items-start justify-between gap-6">
            <div className="flex gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-lg bg-blue-600 text-white">
                <Bell size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-800">Envio automático da mensagem Pix</h2>
                <p className="mt-2 text-gray-500 leading-6">
                  Quando ativo, ao gerar uma compra o sistema envia nome, telefone, produtos, valor total e chave Pix para a campanha instantânea da Naty.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              disabled={saving || !settings}
              onClick={handleToggle}
              className={switchClass}
            >
              <span className={knobClass} />
            </button>
          </div>

          <div className="mt-6 flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
            <span className="text-sm font-medium text-gray-500">Status atual</span>
            <span className={'text-sm font-bold ' + (enabled ? 'text-green-600' : 'text-gray-500')}>
              {enabled ? 'Ativo' : 'Inativo'}
            </span>
          </div>

          <div className="mt-5 min-h-6">
            {saving && (
              <p className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 size={16} className="animate-spin" />
                Salvando...
              </p>
            )}
            {saved && !saving && (
              <p className="flex items-center gap-2 text-sm text-green-600">
                <Save size={16} />
                Configuração salva
              </p>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
