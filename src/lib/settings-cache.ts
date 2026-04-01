import { prisma } from './db';

let cachedSettings: Record<string, string> | null = null;
let cacheTimestamp: number | null = null;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes cache TTL

export async function getCachedSetting(key: string) {
  const now = Date.now();

  // Check if cache is expired or doesn't exist
  if (!cachedSettings || !cacheTimestamp || now - cacheTimestamp > CACHE_TTL) {
    const all = await prisma.systemConfig.findMany();
    cachedSettings = Object.fromEntries(all.map((s) => [s.key, s.value]));
    cacheTimestamp = now;
  }

  return cachedSettings[key];
}

export function clearSettingsCache() {
  cachedSettings = null;
  cacheTimestamp = null;
}

// Force refresh cache for specific key
export async function refreshSetting(key: string) {
  const setting = await prisma.systemConfig.findUnique({
    where: { key }
  });

  if (setting && cachedSettings) {
    cachedSettings[key] = setting.value;
    console.log(`Cache refreshed for key: ${key} with value: ${setting.value}`);
  } else if (!cachedSettings) {
    // If cache doesn't exist, refresh entire cache
    const all = await prisma.systemConfig.findMany();
    cachedSettings = Object.fromEntries(all.map((s) => [s.key, s.value]));
    cacheTimestamp = Date.now();
    console.log('Full cache refreshed');
  }
}

// Debug function to check cache status
export function getCacheStatus() {
  return {
    hasCache: !!cachedSettings,
    cacheSize: cachedSettings ? Object.keys(cachedSettings).length : 0,
    cacheTimestamp,
    isExpired: cacheTimestamp ? Date.now() - cacheTimestamp > CACHE_TTL : true
  };
}
