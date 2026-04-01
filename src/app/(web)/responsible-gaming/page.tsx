import {
  AlertTriangle,
  CheckCircle,
  Heart,
  HelpCircle,
  Info,
  Lock,
  Shield,
  Users
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import Header from '../_components/header';

const ResponsibleGamingPage = async () => {
  const t = await getTranslations('BettingHomePage');

  const adviceItems = [
    t('responsibleGaming.advice.items.playForEntertainment'),
    t('responsibleGaming.advice.items.avoidChasingLosses'),
    t('responsibleGaming.advice.items.establishLimits'),
    t('responsibleGaming.advice.items.doNotInterfere'),
    t('responsibleGaming.advice.items.neverGambleUnless'),
    t('responsibleGaming.advice.items.takeBreaks')
  ];

  const selfAssessmentQuestions = [
    t('responsibleGaming.selfAssessment.questions.affectWork'),
    t('responsibleGaming.selfAssessment.questions.causedArguments'),
    t('responsibleGaming.selfAssessment.questions.returnToWinBack'),
    t('responsibleGaming.selfAssessment.questions.borrowedMoney'),
    t('responsibleGaming.selfAssessment.questions.sourceOfIncome'),
    t('responsibleGaming.selfAssessment.questions.difficultToLimit')
  ];

  const supportOrganizations = [
    {
      name: t(
        'responsibleGaming.whatToDo.organizations.gamblersAnonymous.name'
      ),
      description: t(
        'responsibleGaming.whatToDo.organizations.gamblersAnonymous.description'
      )
    },
    {
      name: t('responsibleGaming.whatToDo.organizations.gamblingTherapy.name'),
      description: t(
        'responsibleGaming.whatToDo.organizations.gamblingTherapy.description'
      )
    },
    {
      name: t('responsibleGaming.whatToDo.organizations.gamCare.name'),
      description: t(
        'responsibleGaming.whatToDo.organizations.gamCare.description'
      )
    }
  ];

  const underagePreventionTips = [
    t('responsibleGaming.underageGambling.tips.passwordProtect'),
    t('responsibleGaming.underageGambling.tips.doNotLeaveDevice'),
    t('responsibleGaming.underageGambling.tips.makeSureDetails'),
    t('responsibleGaming.underageGambling.tips.doNotSavePasswords'),
    t('responsibleGaming.underageGambling.tips.downloadFiltering')
  ];

  return (
    <div className='min-h-screen pb-16'>
      <Header showNavigation={false} />

      {/* Hero Section */}
      <div className='relative overflow-hidden pt-2'>
        <div className='absolute inset-0 bg-gradient-to-b from-emerald-500/10 to-transparent' />
        <div className='relative px-6'>
          <div className='mb-8 text-center'>
            <div className='mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 shadow-lg backdrop-blur-lg'>
              <Shield className='h-10 w-10 text-emerald-300' />
            </div>
            <h1 className='mb-3 bg-gradient-to-r from-white to-emerald-200 bg-clip-text text-3xl font-bold text-transparent'>
              {t('responsibleGaming.title')}
            </h1>
            <p className='mx-auto max-w-2xl text-lg text-emerald-200/60'>
              {t('responsibleGaming.heroDescription')}
            </p>
          </div>
        </div>
      </div>

      {/* Introduction Section */}
      <div className='mb-6 px-4'>
        <div className='rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 to-green-500/20 p-5 backdrop-blur-lg'>
          <div className='flex items-start gap-4'>
            <div className='flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-white/10'>
              <Info className='h-6 w-6 text-white' />
            </div>
            <div>
              <h2 className='mb-3 text-xl font-bold text-white'>
                {t('responsibleGaming.ourCommitment.title')}
              </h2>
              <p className='text-sm leading-relaxed text-emerald-200/80'>
                {t('responsibleGaming.ourCommitment.description')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Advice for Players Section */}
      <div className='mb-6 px-4'>
        <div className='rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 to-green-500/20 p-5 backdrop-blur-lg'>
          <div className='mb-4 flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-white/10'>
              <CheckCircle className='h-6 w-6 text-white' />
            </div>
            <div className='flex-1'>
              <h2 className='text-xl font-bold text-white'>
                {t('responsibleGaming.advice.title')}
              </h2>
              <div className='mt-1 flex items-center gap-2'>
                <div className='h-2 w-2 rounded-full bg-emerald-400'></div>
                <span className='text-xs text-emerald-300'>
                  {t('responsibleGaming.advice.subtitle')}
                </span>
              </div>
            </div>
          </div>

          <div className='space-y-3'>
            {adviceItems.map((item, index) => (
              <div key={index} className='flex items-start gap-3'>
                <div className='mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-emerald-400'></div>
                <p className='text-sm leading-relaxed text-emerald-200/80'>
                  {item}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Self-Assessment Section */}
      <div className='mb-6 px-4'>
        <div className='rounded-2xl border border-amber-400/30 bg-gradient-to-br from-amber-500/20 to-orange-500/20 p-5 backdrop-blur-lg'>
          <div className='mb-4 flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-white/10'>
              <HelpCircle className='h-6 w-6 text-white' />
            </div>
            <div className='flex-1'>
              <h2 className='text-xl font-bold text-white'>
                {t('responsibleGaming.selfAssessment.title')}
              </h2>
              <div className='mt-1 flex items-center gap-2'>
                <div className='h-2 w-2 rounded-full bg-amber-400'></div>
                <span className='text-xs text-amber-300'>
                  {t('responsibleGaming.selfAssessment.subtitle')}
                </span>
              </div>
            </div>
          </div>

          <div className='mb-4 rounded-xl border border-amber-400/20 bg-amber-500/10 p-3'>
            <p className='text-sm text-amber-200/90'>
              {t('responsibleGaming.selfAssessment.description')}
            </p>
          </div>

          <div className='space-y-3'>
            {selfAssessmentQuestions.map((question, index) => (
              <div key={index} className='flex items-start gap-3'>
                <div className='mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-amber-400'></div>
                <p className='text-sm leading-relaxed text-amber-200/80'>
                  {question}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* What to Do Section */}
      <div className='mb-6 px-4'>
        <div className='rounded-2xl border border-blue-400/30 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 p-5 backdrop-blur-lg'>
          <div className='mb-4 flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-white/10'>
              <Heart className='h-6 w-6 text-white' />
            </div>
            <div className='flex-1'>
              <h2 className='text-xl font-bold text-white'>
                {t('responsibleGaming.whatToDo.title')}
              </h2>
              <div className='mt-1 flex items-center gap-2'>
                <div className='h-2 w-2 rounded-full bg-blue-400'></div>
                <span className='text-xs text-blue-300'>
                  {t('responsibleGaming.whatToDo.subtitle')}
                </span>
              </div>
            </div>
          </div>

          <p className='mb-4 text-sm text-blue-200/80'>
            {t('responsibleGaming.whatToDo.description')}
          </p>

          <div className='space-y-3'>
            {supportOrganizations.map((org, index) => (
              <div
                key={index}
                className='rounded-xl border border-blue-400/20 bg-blue-500/10 p-4'
              >
                <h3 className='mb-2 text-base font-semibold text-white'>
                  {org.name}
                </h3>
                <p className='text-sm text-blue-200/70'>{org.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How We Can Help Section */}
      <div className='mb-6 px-4'>
        <div className='rounded-2xl border border-purple-400/30 bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-5 backdrop-blur-lg'>
          <div className='mb-4 flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-white/10'>
              <Users className='h-6 w-6 text-white' />
            </div>
            <div className='flex-1'>
              <h2 className='text-xl font-bold text-white'>
                {t('responsibleGaming.howWeCanHelp.title')}
              </h2>
              <div className='mt-1 flex items-center gap-2'>
                <div className='h-2 w-2 rounded-full bg-purple-400'></div>
                <span className='text-xs text-purple-300'>
                  {t('responsibleGaming.howWeCanHelp.subtitle')}
                </span>
              </div>
            </div>
          </div>

          <div className='space-y-4'>
            <p className='text-sm leading-relaxed text-purple-200/80'>
              {t('responsibleGaming.howWeCanHelp.description')}
            </p>

            <div className='rounded-xl border border-purple-400/20 bg-purple-500/10 p-4'>
              <div className='space-y-2'>
                <div className='flex items-start gap-3'>
                  <div className='mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-purple-400'></div>
                  <p className='text-sm text-purple-200/80'>
                    {t('responsibleGaming.howWeCanHelp.contactSupport')}
                  </p>
                </div>
                <div className='flex items-start gap-3'>
                  <div className='mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-purple-400'></div>
                  <p className='text-sm text-purple-200/80'>
                    {t('responsibleGaming.howWeCanHelp.coolingOffPeriod')}
                  </p>
                </div>
                <div className='flex items-start gap-3'>
                  <div className='mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-purple-400'></div>
                  <p className='text-sm text-purple-200/80'>
                    {t('responsibleGaming.howWeCanHelp.contactOtherSites')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Underage Gambling Section */}
      <div className='mb-6 px-4'>
        <div className='rounded-2xl border border-red-400/30 bg-gradient-to-br from-red-500/20 to-pink-500/20 p-5 backdrop-blur-lg'>
          <div className='mb-4 flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-white/10'>
              <Lock className='h-6 w-6 text-white' />
            </div>
            <div className='flex-1'>
              <h2 className='text-xl font-bold text-white'>
                {t('responsibleGaming.underageGambling.title')}
              </h2>
              <div className='mt-1 flex items-center gap-2'>
                <div className='h-2 w-2 rounded-full bg-red-400'></div>
                <span className='text-xs text-red-300'>
                  {t('responsibleGaming.underageGambling.subtitle')}
                </span>
              </div>
            </div>
          </div>

          <div className='mb-4 rounded-xl border border-red-400/20 bg-red-500/10 p-3'>
            <p className='text-sm text-red-200/90'>
              {t('responsibleGaming.underageGambling.description')}
            </p>
          </div>

          <p className='mb-3 text-sm font-semibold text-red-200/80'>
            {t('responsibleGaming.underageGambling.adviseParents')}
          </p>

          <div className='space-y-3'>
            {underagePreventionTips.map((tip, index) => (
              <div key={index} className='flex items-start gap-3'>
                <div className='mt-2 h-2 w-2 flex-shrink-0 rounded-full bg-red-400'></div>
                <p className='text-sm leading-relaxed text-red-200/80'>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Important Notice */}
      <div className='mb-8 px-4'>
        <div className='rounded-2xl border border-amber-400/30 bg-gradient-to-r from-amber-500/10 to-orange-500/10 p-5 backdrop-blur-lg'>
          <div className='flex items-start gap-4'>
            <div className='flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-amber-500/20'>
              <AlertTriangle className='h-6 w-6 text-amber-400' />
            </div>
            <div>
              <h3 className='mb-3 text-lg font-bold text-amber-300'>
                {t('responsibleGaming.importantReminder.title')}
              </h3>
              <div className='space-y-2 text-sm text-amber-200/80'>
                <p>{t('responsibleGaming.importantReminder.description')}</p>
                <div className='mt-3 flex items-center gap-2'>
                  <div className='h-1.5 w-1.5 rounded-full bg-amber-400'></div>
                  <span>
                    {t('responsibleGaming.importantReminder.mustBe18')}
                  </span>
                </div>
                <div className='flex items-center gap-2'>
                  <div className='h-1.5 w-1.5 rounded-full bg-amber-400'></div>
                  <span>
                    {t('responsibleGaming.importantReminder.canBeAddictive')}
                  </span>
                </div>
                <div className='flex items-center gap-2'>
                  <div className='h-1.5 w-1.5 rounded-full bg-amber-400'></div>
                  <span>
                    {t('responsibleGaming.importantReminder.setLimits')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResponsibleGamingPage;
