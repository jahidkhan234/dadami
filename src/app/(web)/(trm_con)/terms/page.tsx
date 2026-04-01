import { generateMetadata as generateSEOMetadata } from '@/lib/utils/seo';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle,
  Clock,
  CreditCard,
  FileText,
  Gavel,
  Globe,
  Info,
  Mail,
  Scale,
  Shield,
  Smartphone,
  Users,
  XCircle
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Header from '../../_components/header';

export async function generateMetadata() {
  return generateSEOMetadata({
    title: 'Terms & Conditions - BetHeven',
    description:
      "Read BetHeven's Terms and Conditions. Understand the rules, regulations, and guidelines for using our betting and casino platform.",
    keywords: [
      'terms and conditions',
      'terms of service',
      'user agreement',
      'legal terms'
    ],
    url: '/terms',
    type: 'website'
  });
}

const TermsAndConditionsPage = async () => {
  const t = await getTranslations('BettingHomePage');
  const termsSections = [
    {
      id: 'acceptance',
      title: 'Acceptance of Terms',
      icon: CheckCircle,
      color: 'from-emerald-500/20 to-green-500/20',
      border: 'border-emerald-400/30',
      content: [
        'By accessing and using BetApp, you accept and agree to be bound by these Terms and Conditions.',
        'You must be at least 18 years old to use our services.',
        'You are responsible for ensuring that your use of BetApp complies with applicable laws in your jurisdiction.',
        'We reserve the right to modify these terms at any time, and continued use constitutes acceptance of changes.'
      ]
    },
    {
      id: 'account',
      title: 'Account Registration',
      icon: Users,
      color: 'from-blue-500/20 to-cyan-500/20',
      border: 'border-blue-400/30',
      content: [
        'You must provide accurate and complete information during registration.',
        'One account per person is allowed. Multiple accounts may result in termination.',
        'You are responsible for maintaining the confidentiality of your account credentials.',
        'You must immediately notify us of any unauthorized use of your account.',
        'We reserve the right to suspend or terminate accounts that violate our terms.'
      ]
    },
    {
      id: 'betting',
      title: 'Betting Rules',
      icon: Scale,
      color: 'from-purple-500/20 to-pink-500/20',
      border: 'border-purple-400/30',
      content: [
        'All bets are final once confirmed and cannot be cancelled or changed.',
        'We reserve the right to void any bet that results from obvious errors or system malfunctions.',
        'Odds are subject to change until the bet is confirmed.',
        'Maximum payout limits apply as displayed in our betting rules.',
        'We are not responsible for any third-party information or statistics used for betting decisions.'
      ]
    },
    {
      id: 'financial',
      title: 'Financial Terms',
      icon: CreditCard,
      color: 'from-amber-500/20 to-orange-500/20',
      border: 'border-amber-400/30',
      content: [
        'All transactions are processed in Bangladeshi Taka (৳).',
        'Minimum deposit and withdrawal amounts apply as specified in our payment policy.',
        'Withdrawal requests are processed within 24-48 hours during business days.',
        'We may require verification documents before processing withdrawals.',
        'Chargebacks or payment reversals may result in account suspension.'
      ]
    },
    {
      id: 'responsible',
      title: 'Responsible Gaming',
      icon: Shield,
      color: 'from-green-500/20 to-emerald-500/20',
      border: 'border-green-400/30',
      content: [
        'Set deposit limits and stick to them. You can set limits in your account settings.',
        'Take regular breaks and avoid chasing losses.',
        'Gambling should be for entertainment, not as a way to make money.',
        'Self-exclusion options are available for players who need them.',
        'Contact support if you feel you may have a gambling problem.'
      ]
    },
    {
      id: 'intellectual',
      title: 'Intellectual Property',
      icon: BookOpen,
      color: 'from-indigo-500/20 to-purple-500/20',
      border: 'border-indigo-400/30',
      content: [
        'All content on BetApp, including logos, graphics, and software, is our property.',
        'You may not copy, modify, or distribute any content without our written permission.',
        'The BetApp name and logo are registered trademarks.',
        'User-generated content becomes our property for platform operation purposes.',
        'Any infringement may result in legal action.'
      ]
    },
    {
      id: 'liability',
      title: 'Limitation of Liability',
      icon: AlertTriangle,
      color: 'from-red-500/20 to-pink-500/20',
      border: 'border-red-400/30',
      content: [
        'We are not liable for any indirect, incidental, or consequential damages.',
        'Our liability is limited to the amount of the disputed transaction.',
        'We are not responsible for losses due to system failures or technical issues.',
        'We do not guarantee uninterrupted or error-free service.',
        'You acknowledge that betting involves risk and you may lose money.'
      ]
    },
    {
      id: 'termination',
      title: 'Termination',
      icon: XCircle,
      color: 'from-gray-500/20 to-slate-500/20',
      border: 'border-gray-400/30',
      content: [
        'We may suspend or terminate your account at our discretion.',
        'Termination may result from violation of these terms, fraudulent activity, or legal requirements.',
        'Upon termination, any outstanding balance may be forfeited.',
        'You may close your account at any time by contacting customer support.',
        'Certain provisions survive termination, including intellectual property and liability limitations.'
      ]
    },
    {
      id: 'governing',
      title: 'Governing Law',
      icon: Gavel,
      color: 'from-yellow-500/20 to-amber-500/20',
      border: 'border-yellow-400/30',
      content: [
        'These terms are governed by the laws of Bangladesh.',
        'Any disputes shall be subject to the exclusive jurisdiction of Bangladeshi courts.',
        'We comply with all applicable Bangladeshi laws and regulations.',
        'International users are responsible for compliance with their local laws.',
        'We may block access from jurisdictions where our services are restricted.'
      ]
    },
    {
      id: 'contact',
      title: 'Contact Information',
      icon: Mail,
      color: 'from-cyan-500/20 to-blue-500/20',
      border: 'border-cyan-400/30',
      content: [
        'For terms-related inquiries: legal@betapp.com',
        'Customer Support: support@betapp.com',
        'Response Time: Within 48 hours for legal matters',
        'Official Address: [Your Company Legal Address]',
        'Phone: [Your Legal Department Contact Number]'
      ]
    }
  ];

  const importantPoints = [
    {
      icon: Clock,
      title: t('terms.importantPoints.updates.title'),
      description: t('terms.importantPoints.updates.description'),
      color: 'from-blue-500/15 to-cyan-500/15'
    },
    {
      icon: Shield,
      title: t('terms.importantPoints.security.title'),
      description: t('terms.importantPoints.security.description'),
      color: 'from-emerald-500/15 to-green-500/15'
    },
    {
      icon: Globe,
      title: t('terms.importantPoints.compliance.title'),
      description: t('terms.importantPoints.compliance.description'),
      color: 'from-purple-500/15 to-pink-500/15'
    },
    {
      icon: Smartphone,
      title: t('terms.importantPoints.access.title'),
      description: t('terms.importantPoints.access.description'),
      color: 'from-amber-500/15 to-orange-500/15'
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
              <FileText className='h-8 w-8 text-emerald-300' />
            </div>
            <h1 className='mb-2 bg-linear-to-r from-white to-emerald-200 bg-clip-text text-2xl font-bold text-transparent md:text-3xl'>
              {t('terms.hero.title')}
            </h1>
            <p className='mx-auto max-w-2xl text-sm text-emerald-200/60 md:text-base'>
              {t('terms.hero.description')}
            </p>
          </div>

          {/* Last Updated */}
          <div className='mb-4 rounded-xl border border-emerald-400/20 bg-linear-to-br from-emerald-500/10 to-cyan-500/10 p-3 text-center backdrop-blur-lg'>
            <p className='text-xs text-emerald-300 md:text-sm'>
              <strong>{t('terms.lastUpdated')}</strong> December 1, 2024 •
              <span className='ml-1 text-emerald-400'>
                {t('terms.version')} 3.2
              </span>
            </p>
            <p className='mt-1 text-[10px] text-emerald-200/50 md:text-xs'>
              {t('terms.effectiveImmediately')}
            </p>
          </div>

          {/* Quick Info Cards */}
          <div className='mb-6 grid grid-cols-2 gap-2'>
            {importantPoints.map((point, index) => (
              <div
                key={index}
                className={`rounded-xl border border-emerald-400/20 bg-linear-to-br p-3 backdrop-blur-lg ${point.color}`}
              >
                <div className='flex items-center gap-2'>
                  <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10'>
                    <point.icon className='h-4 w-4 text-white' />
                  </div>
                  <div className='min-w-0 flex-1'>
                    <h3 className='mb-0.5 text-xs font-semibold text-white md:text-sm'>
                      {point.title}
                    </h3>
                    <p className='text-[10px] text-emerald-200/50 md:text-xs'>
                      {point.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Terms Sections */}
      <div className='space-y-3 px-4'>
        {termsSections.map((section, index) => (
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
                      {t('terms.sections.section')} {index + 1}{' '}
                      {t('terms.sections.of')} {termsSections.length}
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
              <AlertTriangle className='h-5 w-5 text-amber-400' />
            </div>
            <div className='min-w-0 flex-1'>
              <h3 className='mb-2 text-base font-bold text-amber-300 md:text-lg'>
                {t('terms.importantNotice.title')}
              </h3>
              <div className='space-y-2 text-xs text-amber-200/80 md:text-sm'>
                <p>{t('terms.importantNotice.description')}</p>
                <div className='space-y-1.5'>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400'></div>
                    <span className='text-xs'>
                      {t('terms.importantNotice.points.ageRequirement')}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400'></div>
                    <span className='text-xs'>
                      {t('terms.importantNotice.points.responsibleGaming')}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400'></div>
                    <span className='text-xs'>
                      {t('terms.importantNotice.points.amendTerms')}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <div className='h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400'></div>
                    <span className='text-xs'>
                      {t('terms.importantNotice.points.violation')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Acceptance Section */}
      <div className='mt-4 px-4'>
        <div className='rounded-xl border border-emerald-400/30 bg-linear-to-r from-emerald-500/10 to-cyan-500/10 p-4 backdrop-blur-lg'>
          <div className='flex items-start gap-3'>
            <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20'>
              <Info className='h-5 w-5 text-emerald-400' />
            </div>
            <div className='min-w-0 flex-1'>
              <h3 className='mb-2 text-base font-bold text-emerald-300 md:text-lg'>
                {t('terms.acceptance.title')}
              </h3>
              <div className='space-y-2 text-xs text-emerald-200/80 md:text-sm'>
                <p>{t('terms.acceptance.description')}</p>
                <div className='grid grid-cols-2 gap-2'>
                  <div className='flex items-center gap-2'>
                    <CheckCircle className='h-3.5 w-3.5 shrink-0 text-emerald-400' />
                    <span className='text-xs'>
                      {t('terms.acceptance.points.age18')}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <CheckCircle className='h-3.5 w-3.5 shrink-0 text-emerald-400' />
                    <span className='text-xs'>
                      {t('terms.acceptance.points.readTerms')}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <CheckCircle className='h-3.5 w-3.5 shrink-0 text-emerald-400' />
                    <span className='text-xs'>
                      {t('terms.acceptance.points.agree')}
                    </span>
                  </div>
                  <div className='flex items-center gap-2'>
                    <CheckCircle className='h-3.5 w-3.5 shrink-0 text-emerald-400' />
                    <span className='text-xs'>
                      {t('terms.acceptance.points.accept')}
                    </span>
                  </div>
                </div>
                <p className='mt-2 text-[10px] text-emerald-300/60 md:text-xs'>
                  {t('terms.acceptance.disagree')}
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
            {t('terms.cta.title')}
          </h3>
          <p className='mb-3 text-xs text-blue-200/60 md:text-sm'>
            {t('terms.cta.description')}
          </p>
          <div className='flex flex-col gap-2 sm:flex-row sm:justify-center'>
            <button className='rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-white transition-transform active:scale-95 md:text-sm'>
              {t('terms.cta.contactLegal')}
            </button>
            <button className='rounded-xl border border-emerald-400/30 px-5 py-2.5 text-xs font-semibold text-emerald-300 transition-transform active:scale-95 md:text-sm'>
              {t('terms.cta.downloadPDF')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditionsPage;
