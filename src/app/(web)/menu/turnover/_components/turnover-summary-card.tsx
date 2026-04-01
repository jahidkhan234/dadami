import type { TurnoverSummary } from '@/types/turnover';
import { useTranslations } from 'next-intl';

type Props = {
  summary: TurnoverSummary;
};

const TurnoverSummaryCard = ({ summary }: Props) => {
  const t = useTranslations('BettingHomePage');
  const progress =
    summary.totalRequired === 0
      ? 100
      : Math.min(
          100,
          Math.round((summary.fulfilledAmount / summary.totalRequired) * 100)
        );

  const remainingText = summary.remainingAmount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  // Distinct events progress — only meaningful for sportsbook (minDistinctEvents > 0)
  const requiresDistinctEvents =
    (summary.nextRequirement?.minDistinctEvents ?? 0) > 0;
  const eventsProgress =
    requiresDistinctEvents && summary.nextRequirement
      ? Math.min(
          100,
          Math.round(
            (summary.nextRequirement.distinctEventsCount /
              summary.nextRequirement.minDistinctEvents) *
              100
          )
        )
      : 100;

  const eventsRemaining = summary.nextRequirement?.eventsRemaining ?? 0;

  return (
    <div className='rounded-2xl border border-emerald-400/30 bg-linear-to-br from-emerald-500/20 to-cyan-500/10 p-5 shadow-lg shadow-emerald-500/10 backdrop-blur-xl'>
      <div className='flex items-center justify-between'>
        <div>
          <p className='text-sm text-emerald-100/80'>
            {t('turnover.summary.remainingTurnover')}
          </p>
          <p className='text-3xl font-semibold text-white'>৳{remainingText}</p>
        </div>
        <div className='text-right text-sm text-white/70'>
          <p>{t('turnover.summary.totalTarget')}</p>
          <p className='text-lg font-semibold text-white'>
            ৳
            {summary.totalRequired.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </p>
        </div>
      </div>

      {/* Amount Progress */}
      <div className='mt-4'>
        <div className='flex items-center justify-between text-xs text-white/70'>
          <span>{t('turnover.summary.progress')}</span>
          <span>{progress}%</span>
        </div>
        <div className='mt-2 h-3 rounded-full bg-white/15'>
          <div
            className='h-3 rounded-full bg-linear-to-r from-emerald-400 to-cyan-400 transition-all'
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Distinct Matches Progress — only for sportsbook bonus (minDistinctEvents > 0) */}
      {summary.nextRequirement && requiresDistinctEvents && (
        <div className='mt-4'>
          <div className='flex items-center justify-between text-xs text-white/70'>
            <span>
              {t('turnover.summary.distinctMatches') || 'Distinct Live Matches'}
            </span>
            <span>
              {summary.nextRequirement.distinctEventsCount} /{' '}
              {summary.nextRequirement.minDistinctEvents}
            </span>
          </div>
          <div className='mt-2 h-3 rounded-full bg-white/15'>
            <div
              className='h-3 rounded-full bg-linear-to-r from-amber-400 to-orange-400 transition-all'
              style={{ width: `${eventsProgress}%` }}
            />
          </div>
          {eventsRemaining > 0 && (
            <p className='mt-1 text-xs text-amber-300/80'>
              {t('turnover.summary.matchesNeeded') ||
                `Bet on ${eventsRemaining} more live match${eventsRemaining > 1 ? 'es' : ''} required`}
            </p>
          )}
        </div>
      )}

      {summary.nextRequirement ? (
        <div className='mt-4 rounded-xl border border-white/10 bg-white/10 p-4 text-sm text-white/80'>
          <p className='font-semibold text-white'>
            {t('turnover.summary.nextToClear')}
          </p>
          <p className='mt-1 text-xs text-white/70'>
            {t('turnover.summary.deposit')}:{' '}
            <span className='font-semibold text-white'>
              ৳
              {summary.nextRequirement.deposit.amount.toLocaleString(
                undefined,
                { minimumFractionDigits: 2, maximumFractionDigits: 2 }
              )}
            </span>{' '}
            • {t('turnover.summary.placedOn')}{' '}
            {new Date(
              summary.nextRequirement.deposit.createdAt
            ).toLocaleDateString()}
          </p>
          <p className='mt-2 text-xs text-white/70'>
            {t('turnover.summary.gameplayNeeded')}{' '}
            <span className='font-semibold'>
              ৳{summary.nextRequirement.remainingAmount.toLocaleString()}
            </span>
          </p>
          {/* Show distinct matches requirement only for sportsbook */}
          {requiresDistinctEvents && (
            <p className='mt-1 text-xs text-amber-300/80'>
              {t('turnover.summary.distinctMatchesInfo') ||
                `Must bet on ${summary.nextRequirement.minDistinctEvents} different live sports matches`}
            </p>
          )}
        </div>
      ) : (
        <div className='mt-4 rounded-xl bg-emerald-500/20 p-4 text-sm font-semibold text-white'>
          {t('turnover.summary.congratulations')}
        </div>
      )}
    </div>
  );
};

export default TurnoverSummaryCard;
