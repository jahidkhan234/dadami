import { getTurnoverSummary } from '@/lib/actions/turnover.actions';
import { auth } from 'auth';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import Header from '../../_components/header';
import TurnoverRequirementList from './_components/turnover-requirement-list';
import TurnoverSummaryCard from './_components/turnover-summary-card';

const TurnoverPage = async () => {
  const t = await getTranslations('BettingHomePage');
  const session = await auth();

  if (!session?.user) {
    redirect('/auth/login');
  }

  const { success, summary } = await getTurnoverSummary();
  return (
    <section
      className={`min-h-screen bg-[#101d18] text-white ${session.user.id && 'pb-16'}`}
    >
      <Header showNavigation={false} />
      <div className='mx-auto w-full max-w-2xl space-y-6 px-4 pt-4 pb-16'>
        {success && summary ? (
          <>
            <TurnoverSummaryCard summary={summary} />
            <TurnoverRequirementList requirements={summary.requirements} />
            <div className='rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl'>
              <h3 className='text-lg font-semibold text-white'>
                {t('turnover.howItWorks.title')}
              </h3>
              <ul className='mt-3 space-y-2 text-sm text-white/70'>
                <li>• {t('turnover.howItWorks.point1')}</li>
                <li>• {t('turnover.howItWorks.point2')}</li>
                <li>• {t('turnover.howItWorks.point3')}</li>
                <li>• {t('turnover.howItWorks.point4')}</li>
              </ul>
            </div>
          </>
        ) : (
          <div className='rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-white/80'>
            {t('turnover.error.unableToLoad')}
          </div>
        )}
      </div>
    </section>
  );
};

export default TurnoverPage;
