'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '../db';
import { clearSettingsCache, refreshSetting } from '../settings-cache';

export async function getAllSettings() {
  const settings = await prisma.systemConfig.findMany({
    orderBy: { createdAt: 'desc' }
  });
  return settings;
}

export async function getSetting(key: string) {
  const setting = await prisma.systemConfig.findUnique({ where: { key } });
  return setting?.value || null;
}

export async function updateSetting(key: string, value: string) {
  const updated = await prisma.systemConfig.upsert({
    where: { key },
    update: { value },
    create: { key, value }
  });

  // Clear cache and refresh specific setting
  clearSettingsCache();
  await refreshSetting(key);

  revalidatePath('/dashboard/settings/system');
  return updated;
}

export async function addSetting(key: string, value: string) {
  const setting = await prisma.systemConfig.create({
    data: { key, value }
  });

  // Clear cache and refresh specific setting
  clearSettingsCache();
  await refreshSetting(key);

  revalidatePath('/dashboard/settings/system');
  return setting;
}

export async function deleteSetting(key: string) {
  const deleted = await prisma.systemConfig.delete({
    where: { key }
  });

  // Clear cache when setting is deleted
  clearSettingsCache();

  revalidatePath('/dashboard/settings/system');
  return deleted;
}
