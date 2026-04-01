'use client';

import ProfileBackButton from '@/app/(web)/menu/profile/_components/profile-back-button';
import ChangePasswordDialog from '@/app/(web)/menu/settings/_components/change-password-dialog';
import EmailVerificationDialog from '@/app/(web)/menu/settings/_components/email-verification-dialog';
import PhoneVerificationDialog from '@/app/(web)/menu/settings/_components/phone-verification-dialog';
import ProfileEditDialog from '@/app/(web)/menu/settings/_components/profile-edit-dialog';
import SettingRow from '@/app/(web)/menu/settings/_components/setting-row';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';

type SettingsPageClientProps = {
  data: {
    id: string;
    username: string;
    name: string;
    email: string;
    emailVerified: boolean;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    gender?: string | null;
    nationality?: string | null;
    dateOfBirth?: string | null;
    country: string;
    countryFlag: string;
    formattedDob: string;
  };
};

const SettingsPageClient = ({ data }: SettingsPageClientProps) => {
  const t = useTranslations('BettingHomePage');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPhoneModal, setShowPhoneModal] = useState(false);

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
            {t('settings.header.account')}
          </p>
          <h1 className='text-3xl font-semibold text-white'>
            {t('settings.header.title')}
          </h1>
          <p className='text-sm text-white/70'>
            {t('settings.header.description')}
          </p>
        </header>

        <section className='space-y-3'>
          <p className='text-sm font-semibold text-white/70'>
            {t('settings.mainData.title')}
          </p>
          <div className='w-full space-y-2 rounded-xl border border-emerald-500/25 bg-[#0c2318] p-3 shadow-lg backdrop-blur-xl'>
            <SettingRow
              label={t('settings.mainData.name')}
              value={data.name}
              chevron={false}
              trailing={
                <button
                  type='button'
                  onClick={(event) => {
                    event.stopPropagation();
                    setShowProfileModal(true);
                  }}
                  className='rounded-full border border-emerald-400/40 px-3 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/10'
                >
                  {t('settings.contactInfo.manage')}
                </button>
              }
            />

            <SettingRow
              label={t('settings.mainData.dateOfBirth')}
              value={
                data.dateOfBirth
                  ? data.formattedDob
                  : t('settings.mainData.notSet')
              }
              chevron={false}
            />

            <SettingRow
              label={t('settings.mainData.gender') || 'Gender'}
              value={data.gender || t('settings.mainData.notSet')}
              chevron={false}
            />

            <SettingRow
              label={t('settings.mainData.nationality') || 'Nationality'}
              value={data.nationality || t('settings.mainData.notSet')}
              chevron={false}
            />

            <SettingRow
              label={t('settings.mainData.address') || 'Address'}
              value={data.address || t('settings.mainData.notSet')}
              chevron={false}
            />

            <SettingRow
              label={t('settings.mainData.city') || 'City'}
              value={data.city || t('settings.mainData.notSet')}
              chevron={false}
            />

            <SettingRow
              label={t('settings.mainData.countryOfRegistration')}
              value={data.country}
              href='/menu/profile'
              trailing={
                <div className='flex items-center gap-2 text-white/70'>
                  <span className='text-xl'>{data.countryFlag}</span>
                  <ChevronRight className='h-4 w-4' />
                </div>
              }
            />
          </div>
        </section>

        <section className='space-y-3'>
          <p className='text-sm font-semibold text-white/70'>
            {t('settings.contactInfo.title')}
          </p>
          <div className='space-y-2 rounded-xl border border-blue-500/20 bg-[#0b1c29] p-3 shadow-lg backdrop-blur-xl'>
            <SettingRow
              label={t('settings.contactInfo.phoneNumber')}
              value={data.phone ?? t('settings.contactInfo.addPhoneNumber')}
              onClick={() => setShowPhoneModal(true)}
              trailing={
                <button
                  type='button'
                  onClick={(event) => {
                    event.stopPropagation();
                    setShowPhoneModal(true);
                  }}
                  className='rounded-full border border-emerald-400/40 px-4 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/10'
                >
                  {data.phone
                    ? t('settings.contactInfo.manage')
                    : t('settings.contactInfo.verify')}
                </button>
              }
            />

            <SettingRow
              label={t('settings.contactInfo.email')}
              value={data.email}
              trailing={
                <div className='flex items-center gap-2'>
                  {data.emailVerified ? (
                    <span className='inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-100'>
                      <CheckCircle2 className='h-4 w-4' />
                      {t('settings.contactInfo.verified')}
                    </span>
                  ) : (
                    <span className='rounded-full border border-amber-400/60 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-100'>
                      {t('settings.contactInfo.verify')}
                    </span>
                  )}
                  <button
                    type='button'
                    onClick={(event) => {
                      event.stopPropagation();
                      setShowEmailModal(true);
                    }}
                    className='rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white/80 hover:border-emerald-400/40'
                  >
                    {t('settings.contactInfo.manage')}
                  </button>
                </div>
              }
              onClick={() => setShowEmailModal(true)}
            />
          </div>
          <p className='text-xs text-white/60'>
            {t('settings.contactInfo.needToChange')}{' '}
            <Link href='/live-chat' className='font-semibold text-emerald-300'>
              {t('settings.contactInfo.contactSupport')}
            </Link>
          </p>
        </section>

        <section className='space-y-3'>
          <p className='text-sm font-semibold text-white/70'>
            {t('settings.security.title')}
          </p>
          <div className='rounded-xl border border-amber-500/25 bg-[#241606] p-3 shadow-lg backdrop-blur-xl'>
            <SettingRow
              label={t('settings.security.password')}
              value='********'
              helper={t('settings.security.passwordHelper')}
              onClick={() => setShowPasswordModal(true)}
              trailing={
                <button
                  type='button'
                  onClick={(event) => {
                    event.stopPropagation();
                    setShowPasswordModal(true);
                  }}
                  className='rounded-full bg-emerald-500/20 px-4 py-1 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30'
                >
                  {t('settings.security.change')}
                </button>
              }
            />
          </div>
        </section>

        <section className='space-y-3'>
          <p className='text-sm font-semibold text-white/70'>
            {t('settings.otherSettings.title')}
          </p>
          <div className='space-y-2 rounded-xl border border-purple-500/25 bg-[#1b0f20] p-3 shadow-lg backdrop-blur-xl'>
            <SettingRow
              label={t('settings.otherSettings.language')}
              value={t('settings.otherSettings.languageDescription')}
              href='/menu/settings/language'
            />
            <SettingRow
              label={t('settings.otherSettings.activeSessions')}
              value={t('settings.otherSettings.logOutOtherDevices')}
              href='/menu/settings/security'
              trailing={
                <div className='flex items-center gap-2'>
                  <span className='rounded-full bg-red-500/20 px-4 py-1 text-sm font-semibold text-red-200'>
                    {t('settings.otherSettings.end')}
                  </span>
                  <ChevronRight className='h-4 w-4 text-white/40' />
                </div>
              }
            />
          </div>
        </section>

        {/* Logout removed per requirements */}
      </div>

      <ProfileEditDialog
        open={showProfileModal}
        onOpenChange={setShowProfileModal}
        userId={data.id}
        username={data.username}
        name={data.name}
        phone={data.phone}
      />
      <ChangePasswordDialog
        open={showPasswordModal}
        onOpenChange={setShowPasswordModal}
      />
      <EmailVerificationDialog
        open={showEmailModal}
        onOpenChange={setShowEmailModal}
        email={data.email}
        username={data.username}
        verified={data.emailVerified}
      />
      <PhoneVerificationDialog
        open={showPhoneModal}
        onOpenChange={setShowPhoneModal}
        phone={data.phone}
      />
    </div>
  );
};

export default SettingsPageClient;
