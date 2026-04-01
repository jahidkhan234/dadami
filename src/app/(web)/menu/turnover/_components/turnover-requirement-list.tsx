import type { TurnoverRequirementSummary } from '@/types/turnover';
import { TurnoverStatus } from '@prisma/client';
import { useTranslations } from 'next-intl';

type Props = {
  requirements: TurnoverRequirementSummary[];
};

const getStatusStyles = (
  t: ReturnType<typeof useTranslations<'BettingHomePage'>>
) => {
  return {
    [TurnoverStatus.PENDING]: {
      label: t('turnover.requirementList.status.pending'),
      className: 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
    },
    [TurnoverStatus.COMPLETED]: {
      label: t('turnover.requirementList.status.completed'),
      className:
        'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
    },
    [TurnoverStatus.CANCELLED]: {
      label: t('turnover.requirementList.status.cancelled'),
      className: 'bg-slate-500/20 text-slate-200 border border-slate-400/30'
    }
  } as Record<TurnoverStatus, { label: string; className: string }>;
};

const TurnoverRequirementList = ({ requirements }: Props) => {
  const t = useTranslations('BettingHomePage');
  const statusStyles = getStatusStyles(t);

  if (!requirements.length) {
    return (
      <div className='rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-white/70'>
        <p className='text-base font-semibold text-white'>
          {t('turnover.requirementList.noRequirements')}
        </p>
        <p className='mt-2 text-sm text-white/70'>
          {t('turnover.requirementList.noRequirementsDesc')}
        </p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      {requirements.map((requirement) => {
        const status = statusStyles[requirement.status];
        const progress =
          requirement.requiredAmount === 0
            ? 100
            : Math.min(
                100,
                Math.round(
                  (requirement.fulfilledAmount / requirement.requiredAmount) *
                    100
                )
              );

        return (
          <div
            key={requirement.id}
            className='rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl'
          >
            <div className='flex items-start justify-between gap-3'>
              <div>
                <p className='text-sm text-white/70'>
                  {requirement?.isBonusTurnover
                    ? t('turnover.requirementList.bonusAmount')
                    : t('turnover.requirementList.depositAmount')}
                </p>
                <p className='text-xl font-semibold text-white'>
                  ৳
                  {requirement.deposit.amount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </p>
                <p className='text-xs text-white/50'>
                  {t('turnover.requirementList.addedOn')}{' '}
                  {new Date(requirement.deposit.createdAt).toLocaleDateString()}
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
              >
                {status.label}
              </span>
            </div>

            <div className='mt-4 space-y-1 text-xs text-white/70'>
              <div className='flex items-center justify-between'>
                <span>
                  {t('turnover.requirementList.played')} ৳
                  {requirement.fulfilledAmount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </span>
                <span>
                  {t('turnover.requirementList.target')} ৳
                  {requirement.requiredAmount.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </span>
              </div>
              <div className='h-2 rounded-full bg-white/10'>
                <div
                  className={`h-2 rounded-full ${
                    requirement.status === TurnoverStatus.COMPLETED
                      ? 'bg-emerald-400'
                      : 'bg-amber-400'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {requirement.status === TurnoverStatus.PENDING && (
              <div className='mt-3 space-y-2'>
                <p className='text-xs text-white/70'>
                  {t('turnover.requirementList.remainingGameplay')}{' '}
                  <span className='font-semibold text-white'>
                    ৳{requirement.remainingAmount.toLocaleString()}
                  </span>
                </p>
                {/* Distinct matches info — only visible for sportsbook (minDistinctEvents > 0) */}
                {requirement.minDistinctEvents > 0 && (
                  <>
                    <div className='flex items-center justify-between text-xs'>
                      <span className='text-amber-300/80'>
                        {t('turnover.requirementList.distinctMatches') ||
                          'Distinct Matches'}
                        :{' '}
                        <span className='font-semibold'>
                          {requirement.distinctEventsCount} /{' '}
                          {requirement.minDistinctEvents}
                        </span>
                      </span>
                      {requirement.eventsRemaining > 0 && (
                        <span className='text-amber-400/80'>
                          {requirement.eventsRemaining}{' '}
                          {t('turnover.requirementList.matchesRequired') ||
                            'more needed'}
                        </span>
                      )}
                    </div>
                    {/* Distinct events progress bar */}
                    <div className='h-2 rounded-full bg-white/10'>
                      <div
                        className='h-2 rounded-full bg-amber-400'
                        style={{
                          width: `${Math.min(100, (requirement.distinctEventsCount / requirement.minDistinctEvents) * 100)}%`
                        }}
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default TurnoverRequirementList;
