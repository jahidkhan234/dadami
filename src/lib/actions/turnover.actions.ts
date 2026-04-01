'use server';

import { getTurnoverSummaryByUserId } from '@/lib/turnover';
import type { TurnoverSummary } from '@/types/turnover';
import { auth } from 'auth';

export type { TurnoverSummary } from '@/types/turnover';

export async function getTurnoverSummary() {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false as const, error: 'Unauthorized' };
  }

  const summary: TurnoverSummary = await getTurnoverSummaryByUserId(
    session.user.id
  );

  return { success: true as const, summary };
}
