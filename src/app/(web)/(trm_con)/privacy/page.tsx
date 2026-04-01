import { generateMetadata as generateSEOMetadata } from '@/lib/utils/seo';
import { auth } from 'auth';
import {
  BadgeCheck,
  Cookie,
  Download,
  Eye,
  FileText,
  Lock,
  Mail,
  Server,
  Settings,
  Shield,
  Trash2,
  UserCheck
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Header from '../../_components/header';

export async function generateMetadata() {
  return generateSEOMetadata({
    title: 'Privacy Policy - BetHeven',
    description:
      "Read BetHeven's Privacy Policy to understand how we collect, use, and protect your personal information. We are committed to your privacy and data security.",
    keywords: [
      'privacy policy',
      'data protection',
      'privacy',
      'data security',
      'user privacy'
    ],
    url: '/privacy',
    type: 'website'
  });
}

const PrivacyPage = async () => {
  const t = await getTranslations('BettingHomePage');
  const session = await auth();

  const privacySections = [
    {
      id: 'information',
      title: 'Information We Collect',
      icon: Eye,
      color: 'from-blue-500/20 to-cyan-500/20',
      border: 'border-blue-400/30',
      content: [
        'Personal identification information (Name, email address, phone number)',
        'Account information (username, password, preferences)',
        'Financial information for transactions and withdrawals',
        'Technical data (IP address, browser type, device information)',
        'Usage data and gaming activity',
        'Communication records and support tickets'
      ]
    },
    {
      id: 'usage',
      title: 'How We Use Your Information',
      icon: Settings,
      color: 'from-emerald-500/20 to-green-500/20',
      border: 'border-emerald-400/30',
      content: [
        'To create and manage your account',
        'To process transactions and payments',
        'To provide customer support',
        'To improve our services and user experience',
        'To ensure platform security and prevent fraud',
        'To comply with legal obligations',
        'To send important updates and notifications'
      ]
    },
    {
      id: 'protection',
      title: 'Data Protection',
      icon: Shield,
      color: 'from-purple-500/20 to-pink-500/20',
      border: 'border-purple-400/30',
      content: [
        '256-bit SSL encryption for all data transmission',
        'Regular security audits and vulnerability assessments',
        'Strict access controls and authentication protocols',
        'Data anonymization where possible',
        'Secure storage with industry-standard safeguards',
        'Regular staff training on data protection'
      ]
    },
    {
      id: 'sharing',
      title: 'Information Sharing',
      icon: UserCheck,
      color: 'from-amber-500/20 to-orange-500/20',
      border: 'border-amber-400/30',
      content: [
        'We do not sell your personal data to third parties',
        'Limited sharing with verified payment processors',
        'Compliance with legal authorities when required',
        'Service providers under strict confidentiality agreements',
        'Anonymized data for analytics and improvement',
        'Business transfers (in case of merger or acquisition)'
      ]
    },
    {
      id: 'cookies',
      title: 'Cookies & Tracking',
      icon: Cookie,
      color: 'from-yellow-500/20 to-amber-500/20',
      border: 'border-yellow-400/30',
      content: [
        'Essential cookies for platform functionality',
        'Security cookies to protect your account',
        'Performance cookies to improve service',
        'Analytics cookies to understand user behavior',
        'Preference cookies to remember your settings',
        'You can manage cookie preferences in your account settings'
      ]
    },
    {
      id: 'rights',
      title: 'Your Rights',
      icon: BadgeCheck,
      color: 'from-cyan-500/20 to-blue-500/20',
      border: 'border-cyan-400/30',
      content: [
        'Right to access your personal data',
        'Right to correct inaccurate information',
        'Right to delete your personal data',
        'Right to restrict or object to processing',
        'Right to data portability',
        'Right to withdraw consent',
        'Right to lodge complaints with authorities'
      ]
    },
    {
      id: 'retention',
      title: 'Data Retention',
      icon: Server,
      color: 'from-indigo-500/20 to-purple-500/20',
      border: 'border-indigo-400/30',
      content: [
        'Account data: While account is active + 5 years',
        'Transaction records: 7 years for legal compliance',
        'Communication data: 3 years from last contact',
        'Technical logs: 1 year for security purposes',
        'Marketing data: Until consent is withdrawn',
        'Anonymized data: Indefinitely for analytics'
      ]
    },
    {
      id: 'contact',
      title: 'Contact & Support',
      icon: Mail,
      color: 'from-red-500/20 to-pink-500/20',
      border: 'border-red-400/30',
      content: [
        'Data Protection Officer: dpo@betapp.com',
        'General Support: support@betapp.com',
        'Response time: Within 48 hours',
        'Emergency security issues: 24/7 available',
        'Postal address: [Your Company Address]',
        'Phone: [Your Support Phone Number]'
      ]
    }
  ];

  const quickActions = [
    {
      icon: Download,
      title: t('privacy.quickActions.exportData.title'),
      description: t('privacy.quickActions.exportData.description'),
      color: 'from-emerald-500/15 to-cyan-500/15',
      border: 'border-emerald-400/25'
    },
    {
      icon: Trash2,
      title: t('privacy.quickActions.deleteAccount.title'),
      description: t('privacy.quickActions.deleteAccount.description'),
      color: 'from-red-500/15 to-pink-500/15',
      border: 'border-red-400/25'
    },
    {
      icon: Settings,
      title: t('privacy.quickActions.privacySettings.title'),
      description: t('privacy.quickActions.privacySettings.description'),
      color: 'from-blue-500/15 to-indigo-500/15',
      border: 'border-blue-400/25'
    },
    {
      icon: FileText,
      title: t('privacy.quickActions.requestInfo.title'),
      description: t('privacy.quickActions.requestInfo.description'),
      color: 'from-purple-500/15 to-pink-500/15',
      border: 'border-purple-400/25'
    }
  ];

  return (
    <div className='min-h-screen bg-[#01100b] pb-16'>
      <Header showNavigation={false} />

      {/* Hero Section */}
      <div className='relative overflow-hidden pt-2'>
        <div className='absolute inset-0 bg-linear-to-b from-emerald-500/10 to-transparent' />
        <div className='relative px-4 pt-4'>
          <div className='mb-6 text-center'>
            <div className='mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/30 bg-linear-to-br from-emerald-500/20 to-cyan-500/20 shadow-lg backdrop-blur-lg'>
              <Shield className='h-8 w-8 text-emerald-300' />
            </div>
            <h1 className='mb-2 bg-linear-to-r from-white to-emerald-200 bg-clip-text text-2xl font-bold text-transparent md:text-3xl'>
              {t('privacy.hero.title')}
            </h1>
            <p className='mx-auto max-w-2xl text-sm text-emerald-200/60 md:text-base'>
              {t('privacy.hero.description')}
            </p>
          </div>

          {/* Last Updated */}
          <div className='mb-4 rounded-xl border border-emerald-400/20 bg-linear-to-br from-emerald-500/10 to-cyan-500/10 p-3 text-center backdrop-blur-lg'>
            <p className='text-xs text-emerald-300 md:text-sm'>
              <strong>{t('privacy.lastUpdated')}</strong> December 1, 2024 •
              <span className='ml-1 text-emerald-400'>
                {t('privacy.version')} 2.1
              </span>
            </p>
          </div>

          {/* Quick Actions */}
          <div className='mb-6 grid grid-cols-2 gap-2'>
            {quickActions.map((action, index) => (
              <div
                key={index}
                className={`rounded-xl border p-3 backdrop-blur-lg ${action.border} bg-linear-to-br ${action.color} transition-transform duration-200 active:scale-95`}
              >
                <div className='flex items-center gap-2'>
                  <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10'>
                    <action.icon className='h-4 w-4 text-white' />
                  </div>
                  <div className='min-w-0 flex-1'>
                    <h3 className='mb-0.5 text-xs font-semibold text-white md:text-sm'>
                      {action.title}
                    </h3>
                    <p className='text-[10px] text-emerald-200/50 md:text-xs'>
                      {action.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Privacy Sections */}
      <div className='space-y-3 px-4'>
        {privacySections.map((section, index) => (
          <div
            key={section.id}
            className={`rounded-xl border backdrop-blur-lg ${section.border} bg-linear-to-br ${section.color} overflow-hidden`}
          >
            <div className='p-4'>
              <div className='mb-3 flex items-center gap-3'>
                <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10'>
                  <section.icon className='h-5 w-5 text-white' />
                </div>
                <div className='min-w-0 flex-1'>
                  <h2 className='text-base font-bold text-white md:text-lg'>
                    {section.title}
                  </h2>
                  <div className='mt-1 flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 rounded-full bg-emerald-400'></div>
                    <span className='text-[10px] text-emerald-300 md:text-xs'>
                      {t('privacy.sections.section')} {index + 1}{' '}
                      {t('privacy.sections.of')} {privacySections.length}
                    </span>
                  </div>
                </div>
              </div>

              <div className='space-y-2.5'>
                {section.content.map((item, itemIndex) => (
                  <div key={itemIndex} className='flex items-start gap-2.5'>
                    <div className='mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400'></div>
                    <p className='text-xs leading-relaxed text-emerald-200/80 md:text-sm'>
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Important Notice */}
      <div className='mt-4 px-4'>
        <div className='rounded-xl border border-amber-400/30 bg-linear-to-r from-amber-500/10 to-orange-500/10 p-4 backdrop-blur-lg'>
          <div className='flex items-start gap-3'>
            <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-500/20'>
              <Lock className='h-5 w-5 text-amber-400' />
            </div>
            <div className='min-w-0 flex-1'>
              <h3 className='mb-2 text-base font-bold text-amber-300 md:text-lg'>
                {t('privacy.importantNotice.title')}
              </h3>
              <div className='space-y-2 text-xs text-amber-200/80 md:text-sm'>
                <p>{t('privacy.importantNotice.description')}</p>
                <div className='space-y-1.5'>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400'></div>
                    <span className='text-xs'>
                      {t('privacy.importantNotice.tips.strongPasswords')}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400'></div>
                    <span className='text-xs'>
                      {t('privacy.importantNotice.tips.twoFactor')}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400'></div>
                    <span className='text-xs'>
                      {t('privacy.importantNotice.tips.updateContact')}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400'></div>
                    <span className='text-xs'>
                      {t('privacy.importantNotice.tips.reviewActivity')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compliance & Regulations */}
      <div className='mt-4 px-4'>
        <div className='rounded-xl border border-emerald-400/30 bg-linear-to-r from-emerald-500/10 to-cyan-500/10 p-4 backdrop-blur-lg'>
          <div className='flex items-start gap-3'>
            <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20'>
              <FileText className='h-5 w-5 text-emerald-400' />
            </div>
            <div className='min-w-0 flex-1'>
              <h3 className='mb-2 text-base font-bold text-emerald-300 md:text-lg'>
                {t('privacy.compliance.title')}
              </h3>
              <div className='space-y-2 text-xs text-emerald-200/80 md:text-sm'>
                <p>{t('privacy.compliance.description')}</p>
                <div className='grid grid-cols-2 gap-2'>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400'></div>
                    <span className='text-xs'>GDPR (EU)</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400'></div>
                    <span className='text-xs'>CCPA (California)</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400'></div>
                    <span className='text-xs'>PIPEDA (Canada)</span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400'></div>
                    <span className='text-xs'>LGPD (Brazil)</span>
                  </div>
                </div>
                <p className='mt-2 text-[10px] text-emerald-300/60 md:text-xs'>
                  {t('privacy.compliance.updateNote')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className='mt-4 mb-6 px-4'>
        <div className='rounded-xl border border-blue-400/30 bg-linear-to-r from-blue-500/10 to-cyan-500/10 p-4 text-center backdrop-blur-lg'>
          <h3 className='mb-2 text-base font-bold text-white md:text-lg'>
            {t('privacy.cta.title')}
          </h3>
          <p className='mb-3 text-xs text-blue-200/60 md:text-sm'>
            {t('privacy.cta.description')}
          </p>
          <div className='flex flex-col gap-2 sm:flex-row sm:justify-center'>
            <button className='rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-white transition-transform active:scale-95 md:text-sm'>
              {t('privacy.cta.contactSupport')}
            </button>
            <button className='rounded-xl border border-emerald-400/30 px-5 py-2.5 text-xs font-semibold text-emerald-300 transition-transform active:scale-95 md:text-sm'>
              {t('privacy.cta.downloadPDF')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
