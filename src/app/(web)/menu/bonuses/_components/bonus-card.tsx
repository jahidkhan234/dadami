'use client';

import { Button } from '@/components/ui/button';
import { BonusStatus, BonusTargetWallet } from '@prisma/client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useRef, useState, useTransition } from 'react';
import { FaPercentage } from 'react-icons/fa';
import { FaGift } from 'react-icons/fa6';
import { toast } from 'sonner';

type BonusCardProps = {
  bonusId: string;
  title: string;
  amount: number;
  targetWallet: BonusTargetWallet;
  expiresAt: string | null;
  status: BonusStatus;
  badgeLabel: string;
  badgeClassName: string;
  badgeType?: 'firstDeposit' | 'dailyLoss' | 'other';
  onClaim: (formData: FormData) => Promise<void>;
};

export function BonusCard({
  bonusId,
  title,
  amount,
  targetWallet,
  expiresAt,
  status,
  badgeLabel,
  badgeClassName,
  badgeType,
  onClaim
}: BonusCardProps) {
  const t = useTranslations('BettingHomePage');
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  // Optimistic local status: immediately reflect claim so button can't be clicked again
  const [localStatus, setLocalStatus] = useState<BonusStatus>(status);
  // Ref-based lock to prevent double submission even before state updates
  const claimingRef = useRef(false);

  const goesToMain = targetWallet === BonusTargetWallet.MAIN;
  const isExpired = expiresAt ? new Date(expiresAt) < new Date() : false;
  const isClaimable = localStatus === BonusStatus.APPROVED && !isExpired;

  let ctaLabel = t('bonuses.card.claimNow');
  if (isExpired) ctaLabel = t('bonuses.card.expired');
  else if (localStatus === BonusStatus.PENDING)
    ctaLabel = t('bonuses.card.pending');
  else if (localStatus === BonusStatus.CLAIMED)
    ctaLabel = t('bonuses.card.claimed');
  else if (localStatus === BonusStatus.REJECTED)
    ctaLabel = t('bonuses.card.rejected');

  async function handleAction(formData: FormData) {
    // Prevent double-click: bail if already in flight
    if (claimingRef.current) return;
    claimingRef.current = true;

    // Optimistically mark as claimed immediately so button disables right away
    setLocalStatus(BonusStatus.CLAIMED);
    startTransition(async () => {
      try {
        await onClaim(formData);
        toast.success('Bonus claimed successfully!');
        router.refresh();
      } catch (err: any) {
        // Revert optimistic update on failure
        setLocalStatus(status);
        claimingRef.current = false;
        const msg =
          typeof err?.message === 'string'
            ? err.message
            : 'Failed to claim bonus';
        toast.error(msg);
      }
    });
  }

  // Color system for coupon-style cards
  const isFirstDeposit = badgeType === 'firstDeposit';
  const isDaily = badgeType === 'dailyLoss';

  // Simple hash to pick 1 of 3 colors for "Other" bonuses
  const hash =
    bonusId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 3;

  const otherGradient =
    hash === 0
      ? 'from-[#1d4ed8] via-[#1e3a8a] to-[#020617]'
      : hash === 1
        ? 'from-[#7c3aed] via-[#4c1d95] to-[#020617]'
        : 'from-[#22c55e] via-[#15803d] to-[#022c22]';

  const colorClass = isFirstDeposit
    ? 'from-[#f97316] via-[#fb5b5a] to-[#fb923c]'
    : isDaily
      ? 'from-[#0f766e] via-[#115e59] to-[#022c22]'
      : otherGradient;

  const pillBgClass = isFirstDeposit
    ? 'bg-white/20 text-white'
    : isDaily
      ? 'bg-emerald-500/20 text-emerald-50'
      : 'bg-slate-100/15 text-slate-50';

  return (
    <div
      className={`overflow-hidden rounded-2xl bg-[#020617] shadow-sm ${!isClaimable && 'opacity-50'}`}
    >
      <div
        className={`relative flex items-stretch justify-between gap-3 bg-linear-to-r ${colorClass} px-4 py-3`}
      >
        {/* Left: main bonus info */}
        <div className='flex flex-1 flex-col justify-between gap-1'>
          <div className='text-[11px] font-semibold tracking-wide text-white/80 uppercase'>
            {badgeLabel}
          </div>
          <div className='text-lg font-semibold text-white'>{title}</div>
          <div className='text-[11px] text-white/80'>
            {goesToMain
              ? t('bonuses.card.goesToMain')
              : t('bonuses.card.goesToBonus')}
          </div>
          <div className='mt-1 text-lg font-bold text-white'>
            ৳
            {amount.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
          {expiresAt && (
            <div className='text-[11px] text-white/80'>
              {t('bonuses.card.expires')} {new Date(expiresAt).toLocaleString()}
            </div>
          )}
        </div>

        {/* Right: pill + claim button with coupon edge + watermark */}
        <div className='relative flex flex-col items-center justify-between pl-3'>
          <div className='h-full w-px border-l-2 border-dashed border-white/40 opacity-50' />

          {/* Watermark style percentage block */}
          <div className='pointer-events-none absolute right-20 -bottom-5 z-0 items-center justify-center'>
            {goesToMain ? (
              <FaPercentage className='size-20 text-white/50 opacity-50' />
            ) : (
              <FaGift className='size-20 text-white/50 opacity-50' />
            )}
          </div>

          <form
            action={handleAction}
            className='z-10 flex flex-col items-center gap-1'
          >
            <input type='hidden' name='bonusId' value={bonusId} />
            <Button
              type='submit'
              size='sm'
              disabled={!isClaimable || isPending}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${pillBgClass} border border-white/30`}
            >
              {isPending && isClaimable ? t('bonuses.card.claiming') : ctaLabel}
            </Button>
            <span className='text-[10px] text-white/80'>
              {status === BonusStatus.CLAIMED
                ? t('bonuses.card.alreadyClaimed')
                : goesToMain
                  ? t('bonuses.card.cashBonus')
                  : t('bonuses.card.walletBonus')}
            </span>
          </form>
        </div>
      </div>
    </div>
  );
}
