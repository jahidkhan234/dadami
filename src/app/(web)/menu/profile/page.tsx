import CopyButton from '@/app/(web)/menu/profile/_components/copy-button';
import ProfileBackButton from '@/app/(web)/menu/profile/_components/profile-back-button';
import { prisma } from '@/lib/db';
import { formatCurrency } from '@/lib/utils';
import { auth } from 'auth';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { redirect } from 'next/navigation';

const ProfilePage = async () => {
  const t = await getTranslations('BettingHomePage');
  const session = await auth();
  if (!session?.user) redirect('/');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      username: true,
      myReferralCode: true,
      wallet: {
        select: {
          balance: true,
          currency: true
        }
      }
    }
  });

  if (!user) redirect('/');

  const balance = Number(user.wallet?.balance ?? 0);
  const accountId = user.username ?? user.id.slice(0, 8).toUpperCase();
  const referralCode = user.myReferralCode ?? 'No referral code';

  return (
    <div className='relative min-h-screen overflow-hidden bg-[#01100b] text-white'>
      {/* Background gradient effects */}
      <div className='absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
      <div className='absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />

      <div className='relative z-10 mx-auto flex max-w-md flex-col gap-6 px-4 pt-4 pb-20'>
        <ProfileBackButton label={t('profile.backToMenu')} className='w-full' />

        {/* Profile Overview Card */}
        <section className='rounded-xl border border-emerald-500/20 bg-linear-to-br from-emerald-500/10 to-cyan-500/5 p-6 shadow-lg backdrop-blur-xl'>
          <div className='space-y-4'>
            <div>
              <p className='text-[11px] font-semibold text-white/50 uppercase'>
                {t('profile.overview.title')}
              </p>
              <h1 className='mt-2 text-2xl font-semibold text-white'>
                {user.name}
              </h1>
              <p className='mt-1 text-sm text-white/60'>
                {t('profile.overview.primaryMember')}
              </p>
            </div>

            <div className='space-y-2'>
              <div className='flex items-center justify-between gap-3 rounded-lg border-0 bg-white/5 px-3 py-2.5 transition hover:bg-white/10'>
                <div className='min-w-0 flex-1'>
                  <p className='text-[11px] font-semibold tracking-wide text-white/40 uppercase'>
                    {t('profile.overview.accountId')}
                  </p>
                  <p className='mt-0.5 truncate font-semibold text-white'>
                    {accountId}
                  </p>
                </div>
                <CopyButton
                  value={accountId}
                  successMessage={t('profile.overview.accountIdCopied')}
                  className='h-8 w-8 shrink-0 border-white/20 bg-white/10'
                />
              </div>
              <div className='flex items-center justify-between gap-3 rounded-lg border-0 bg-emerald-500/10 px-3 py-2.5 transition hover:bg-emerald-500/15'>
                <div className='min-w-0 flex-1'>
                  <p className='text-[11px] font-semibold tracking-wide text-emerald-100/80 uppercase'>
                    {t('profile.overview.referralCode')}
                  </p>
                  <p className='mt-0.5 truncate font-semibold text-emerald-100'>
                    {referralCode}
                  </p>
                </div>
                <CopyButton
                  value={referralCode}
                  successMessage={t('profile.overview.referralCodeCopied')}
                  className='h-8 w-8 shrink-0 border-emerald-400/40 bg-emerald-500/20 text-emerald-50'
                />
              </div>
            </div>
          </div>
        </section>

        {/* Wallet Card */}
        <section className='rounded-xl border border-blue-500/20 bg-linear-to-br from-blue-500/10 to-indigo-500/5 p-5 shadow-lg backdrop-blur-xl'>
          <div>
            <p className='text-sm text-white/60'>
              {t('profile.wallet.mainAccount')}
            </p>
            <p className='mt-2 text-3xl font-semibold text-white'>
              {formatCurrency(balance)}
            </p>
            <div className='mt-5 grid grid-cols-2 gap-3 text-sm font-semibold'>
              <Link
                href='/deposit'
                className='inline-flex items-center justify-center rounded-xl bg-linear-to-r from-emerald-500 to-emerald-400 py-3 text-white shadow-lg transition hover:from-emerald-400 hover:to-emerald-300 hover:shadow-xl'
              >
                {t('profile.wallet.deposit')}
              </Link>
              <Link
                href='/withdraw'
                className='inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 py-3 text-white/80 transition hover:border-emerald-400/40 hover:bg-white/10 hover:text-white'
              >
                {t('profile.wallet.withdraw')}
              </Link>
            </div>
          </div>
        </section>

        {/* Referral Card */}
        <section className='rounded-xl border border-purple-500/20 bg-linear-to-br from-purple-500/10 to-pink-500/5 p-5 shadow-lg backdrop-blur-xl'>
          <div className='flex items-start justify-between gap-3'>
            <div className='min-w-0 flex-1'>
              <p className='text-xs font-semibold tracking-wide text-purple-100/70 uppercase'>
                {t('profile.referral.shareAndEarn')}
              </p>
              <h2 className='mt-1 text-lg font-semibold text-white'>
                {t('profile.referral.inviteFriends')}
              </h2>
              <p className='mt-1 text-sm text-purple-50/80'>
                {t('profile.referral.description')}
              </p>
            </div>
            <CopyButton
              value={referralCode}
              successMessage={t('profile.overview.referralCodeCopied')}
              className='h-9 w-9 shrink-0 border-white/20 bg-white/10'
            />
          </div>
          <Link
            href='/referral'
            className='mt-4 inline-flex items-center gap-2 text-sm font-semibold text-purple-50 transition hover:text-white'
          >
            {t('profile.referral.openReferralHub')}
            <span aria-hidden='true'>↗</span>
          </Link>
        </section>
      </div>
    </div>
  );
};

export default ProfilePage;
