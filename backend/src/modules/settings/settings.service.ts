import prisma from '../../prisma';

const NATY_CAMPAIGN_ENABLED_KEY = 'naty_campaign_enabled';

function defaultNatyCampaignEnabled(): boolean {
  return process.env.NATY_CAMPAIGN_ENABLED !== 'false';
}

function parseBoolean(value?: string | null): boolean {
  if (value === undefined || value === null || value === '') return defaultNatyCampaignEnabled();
  return value === 'true';
}

export async function isNatyCampaignEnabled(): Promise<boolean> {
  const setting = await prisma.appSetting.findUnique({
    where: { key: NATY_CAMPAIGN_ENABLED_KEY },
  });

  return parseBoolean(setting?.value);
}

export async function getNotificationSettings() {
  const enabled = await isNatyCampaignEnabled();

  await prisma.appSetting.upsert({
    where: { key: NATY_CAMPAIGN_ENABLED_KEY },
    create: { key: NATY_CAMPAIGN_ENABLED_KEY, value: String(enabled) },
    update: {},
  });

  return { natyCampaignEnabled: enabled };
}

export async function updateNotificationSettings(data: { natyCampaignEnabled: boolean }) {
  const setting = await prisma.appSetting.upsert({
    where: { key: NATY_CAMPAIGN_ENABLED_KEY },
    create: { key: NATY_CAMPAIGN_ENABLED_KEY, value: String(data.natyCampaignEnabled) },
    update: { value: String(data.natyCampaignEnabled) },
  });

  return { natyCampaignEnabled: parseBoolean(setting.value) };
}
