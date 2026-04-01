import ProfileBackButton from '@/app/(web)/menu/profile/_components/profile-back-button';
import { getTranslations } from 'next-intl/server';
import LanguageSelectionClient from './_components/language-selection-client';

const LanguagePage = async () => {
  const t = await getTranslations('BettingHomePage');

  return (
    <div className='relative min-h-screen overflow-hidden bg-[#01100b] text-white'>
      {/* Background gradient effects */}
      <div className='absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
      <div className='absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />

      <div className='relative z-10 mx-auto flex max-w-md flex-col gap-6 px-4 pt-6 pb-24'>
        <ProfileBackButton
          label={t('settings.backToMenu')}
          className='w-full border-white/20 bg-white/5'
        />

        <header className='space-y-1'>
          <p className='text-[11px] font-semibold text-white/50 uppercase'>
            {t('language.header.category')}
          </p>
          <h1 className='text-3xl font-semibold text-white'>
            {t('language.header.title')}
          </h1>
          <p className='text-sm text-white/70'>
            {t('language.header.description')}
          </p>
        </header>

        <LanguageSelectionClient />
      </div>
    </div>
  );
};

export default LanguagePage;
