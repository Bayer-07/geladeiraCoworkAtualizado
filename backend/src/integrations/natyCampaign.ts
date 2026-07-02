type CampaignSale = {
  user: {
    name: string;
    phone?: string | null;
  };
  totalAmount: unknown;
  items: Array<{
    quantity: number;
    product?: {
      name?: string | null;
    } | null;
  }>;
};

const DEFAULT_CAMPAIGN_URL = 'https://api.staging.naty.app/api/v3/campaigns/instant';
const DEFAULT_CAMPAIGN_NAME = 'Compra Geladeira Cowork';
const DEFAULT_CHANNEL_ID = 'b22b712d-3fec-4caf-9564-407ce1575031';
const DEFAULT_TEMPLATE_NAME = 'meta_compra_geladeira';
const DEFAULT_TEMPLATE_LANGUAGE = 'pt_BR';
const DEFAULT_QUEUE_ID = '54c8bfd1-1c2d-4d41-95e8-6f5c2da484b5';
const DEFAULT_TICKET_STATUS = 'PENDING';
const DEFAULT_TIMEOUT_MS = 5000;

function getEnv(name: string, fallback = ''): string {
  return process.env[name]?.trim() || fallback;
}

function onlyDigits(value?: string | null): string {
  return (value ?? '').replace(/\D/g, '');
}

function formatCurrency(value: unknown): string {
  const amount = Number(value);
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(amount) ? amount : 0);
}

function formatProducts(items: CampaignSale['items']): string {
  return items
    .map((item) => {
      const productName = item.product?.name?.trim() || 'Produto';
      return item.quantity + 'x ' + productName;
    })
    .join(', ');
}

function getTimeoutMs(): number {
  const value = Number(process.env.NATY_CAMPAIGN_TIMEOUT_MS);
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_TIMEOUT_MS;
}

export async function sendInstantCampaignForSale(sale: CampaignSale): Promise<void> {
  const token = getEnv('NATY_CAMPAIGN_TOKEN');
  if (!token) {
    console.warn('NATY_CAMPAIGN_TOKEN não configurado; notificação da compra não enviada.');
    return;
  }

  const number = onlyDigits(sale.user.phone);
  if (!number) {
    console.warn('Usuário sem telefone; notificação da compra não enviada.');
    return;
  }

  const pixKey = getEnv('PIX_KEY');
  const body = {
    name: getEnv('NATY_CAMPAIGN_NAME', DEFAULT_CAMPAIGN_NAME),
    channelId: getEnv('NATY_CAMPAIGN_CHANNEL_ID', DEFAULT_CHANNEL_ID),
    queueId: getEnv('NATY_CAMPAIGN_QUEUE_ID', DEFAULT_QUEUE_ID),
    ticketStatus: getEnv('NATY_CAMPAIGN_TICKET_STATUS', DEFAULT_TICKET_STATUS),
    template: {
      name: getEnv('NATY_CAMPAIGN_TEMPLATE_NAME', DEFAULT_TEMPLATE_NAME),
      language: getEnv('NATY_CAMPAIGN_TEMPLATE_LANGUAGE', DEFAULT_TEMPLATE_LANGUAGE),
    },
    messages: [
      {
        contact: {
          number,
          name: sale.user.name,
        },
        template: {
          bodyVariables: [
            sale.user.name,
            formatProducts(sale.items),
            formatCurrency(sale.totalAmount),
            pixKey,
          ],
        },
      },
    ],
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), getTimeoutMs());

  try {
    const response = await fetch(getEnv('NATY_CAMPAIGN_URL', DEFAULT_CAMPAIGN_URL), {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const responseBody = await response.text();
      throw new Error('Naty campaign API returned ' + response.status + ': ' + responseBody.slice(0, 500));
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Erro ao enviar campanha instantânea da compra: ' + message);
  } finally {
    clearTimeout(timeout);
  }
}
