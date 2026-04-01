'use client';

import { BonusStatus, BonusTargetWallet } from '@prisma/client';
import { BonusCard } from './bonus-card';

export type SimpleBonus = {
  id: string;
  title: string;
  amount: number;
  targetWallet: BonusTargetWallet;
  expiresAt: string | null;
  status: BonusStatus;
};

type BonusSectionProps = {
  title: string;
  badgeLabel: string;
  badgeClassName: string;
  badgeType?: 'firstDeposit' | 'dailyLoss' | 'other';
  bonuses: SimpleBonus[];
  onClaim: (formData: FormData) => Promise<void>;
};

export function BonusSection({
  title,
  badgeLabel,
  badgeClassName,
  badgeType,
  bonuses,
  onClaim
}: BonusSectionProps) {
  if (!bonuses.length) {
    return null;
  }

  return (
    <section className='space-y-2'>
      {/* <h2 className='text-base font-semibold'>{title}</h2> */}
      <div className='space-y-2'>
        {bonuses.map((bonus) => (
          <BonusCard
            key={bonus.id}
            bonusId={bonus.id}
            title={bonus.title}
            amount={bonus.amount}
            targetWallet={bonus.targetWallet}
            expiresAt={bonus.expiresAt}
            status={bonus.status}
            badgeLabel={badgeLabel}
            badgeClassName={badgeClassName}
            badgeType={badgeType}
            onClaim={onClaim}
          />
        ))}
      </div>
    </section>
  );
}
