'use client';

import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Languages,
  LifeBuoy,
  Search,
  Sparkles
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

type HelpCenterData = Record<
  string,
  Array<{
    question: string;
    answer: string;
  }>
>;

type HelpCenterClientProps = {
  initialLang: 'en' | 'bn';
  dataByLang: Record<
    string,
    {
      help_center: HelpCenterData;
      depositMethods?: HelpCenterData;
    }
  >;
  isAuthenticated: boolean;
};

const MOBILE_GRADIENT =
  'bg-gradient-to-b from-[#0d281f] via-[#081612] to-[#020705]';

const TIPS = [
  'Tip: Use keywords like “deposit” or “referral” to jump to answers faster.',
  'Heads up: Verification steps may vary by region—double check your inbox.',
  'Need a human? Live chat is online 24/7 for urgent requests.'
];

export default function HelpCenterClient({
  initialLang,
  dataByLang,
  isAuthenticated
}: HelpCenterClientProps) {
  const router = useRouter();
  const [currentLang, setCurrentLang] = useState<'en' | 'bn'>(initialLang);
  const dataset = dataByLang[currentLang] ?? {
    help_center: {},
    depositMethods: {}
  };
  const qaSections = dataset.help_center ?? {};
  const depositMethods = dataset.depositMethods ?? {};

  const categories = useMemo(() => Object.keys(qaSections), [qaSections]);
  const [activeCategory, setActiveCategory] = useState(categories[0] ?? '');
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);
  const [expandedDeposit, setExpandedDeposit] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [tipsIndex, setTipsIndex] = useState(0);

  const filteredQuestions = useMemo(() => {
    if (!activeCategory) return [];
    const entries = qaSections[activeCategory] ?? [];
    if (!searchTerm.trim()) return entries;
    const term = searchTerm.toLowerCase();
    return entries.filter(
      (entry) =>
        entry.question.toLowerCase().includes(term) ||
        entry.answer.toLowerCase().includes(term)
    );
  }, [activeCategory, qaSections, searchTerm]);

  useEffect(() => {
    const firstCategory = categories[0] ?? '';
    setActiveCategory(firstCategory);
    setExpandedQuestion(null);
    setExpandedDeposit(null);
    setSearchTerm('');
  }, [currentLang, categories]);

  const handleLanguageToggle = () => {
    const nextLang = currentLang === 'en' ? 'bn' : 'en';
    setCurrentLang(nextLang);
    document.cookie = `betheven_locale=${nextLang}; path=/; max-age=31536000`;
    router.refresh();
  };

  const handleQuestionToggle = (id: string) => {
    setExpandedQuestion((prev) => (prev === id ? null : id));
  };

  const handleTipRefresh = () => {
    setTipsIndex((prev) => (prev + 1) % TIPS.length);
  };

  if (!categories.length) {
    return (
      <div className='rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-white/70'>
        <p>No help content found.</p>
      </div>
    );
  }

  return (
    <div className='space-y-2'>
      <header className='space-y-3 rounded-3xl border border-white/10 bg-linear-to-br from-[#103527] via-[#0d241c] to-[#050706] p-4 py-5 shadow-lg shadow-black/20'>
        <div className='flex items-center justify-between'>
          <div>
            <p className='text-xs font-semibold text-emerald-300 uppercase'>
              Help Center
            </p>
            <h1 className='mt-1 text-xl font-bold text-white'>
              How can we help today?
            </h1>
          </div>
          <button
            onClick={handleLanguageToggle}
            className='inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold tracking-wide text-white/70 uppercase transition hover:bg-white/10'
          >
            <Languages className='h-3.5 w-3.5' />
            {currentLang === 'en' ? 'বাংলা' : 'English'}
          </button>
        </div>
        <div className='flex flex-wrap gap-3 text-sm text-white/60'>
          <span className='inline-flex items-center gap-1 rounded-full bg-black/30 px-3 py-1'>
            <Sparkles className='h-3.5 w-3.5 text-emerald-300' />
            Mobile-first support
          </span>
          <span className='inline-flex items-center gap-1 rounded-full bg-black/30 px-3 py-1'>
            Instant answers
          </span>
          <span className='inline-flex items-center gap-1 rounded-full bg-black/30 px-3 py-1'>
            Live support 24/7
          </span>
        </div>
        <div className='relative mt-4'>
          <input
            type='text'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder='Search “withdrawal”, “bonus”, “referral”…'
            className='h-12 w-full rounded-2xl border border-white/10 bg-black/40 pr-4 pl-12 text-sm text-white placeholder:text-white/40 focus:border-emerald-400 focus:ring-0'
          />
          <Search className='pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-white/50' />
        </div>
      </header>

      <div className='sticky top-2 z-10 -mx-4 bg-[#081612]/80 py-2 backdrop-blur-md'>
        <div className='flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
          {categories.map((category) => (
            <button
              key={category}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-widest text-nowrap uppercase transition',
                activeCategory === category
                  ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                  : 'border-white/10 bg-white/5 text-white/50 hover:text-white/80'
              )}
              onClick={() => {
                setActiveCategory(category);
                setExpandedQuestion(null);
              }}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <section className='space-y-4'>
        <div className='rounded-3xl border border-white/5 p-5'>
          <div className='flex items-center justify-between text-xs text-white/40 uppercase'>
            <span>Pro tip</span>
            <button
              onClick={handleTipRefresh}
              className='text-emerald-300 transition hover:text-emerald-200'
            >
              Refresh
            </button>
          </div>
          <p className='mt-2 text-base text-white/80'>{TIPS[tipsIndex]}</p>
        </div>

        <div className='rounded-3xl border border-white/10 bg-[#0a1c16] px-1 py-2'>
          {filteredQuestions.map((entry, index) => {
            const id = `${activeCategory}-${index}`;
            const isOpen = expandedQuestion === id;
            return (
              <div
                key={id}
                className='border-b border-white/5 last:border-none'
              >
                <button
                  className='flex w-full items-center justify-between gap-4 px-4 py-3 text-left'
                  onClick={() => handleQuestionToggle(id)}
                >
                  <span className='text-sm font-semibold text-white'>
                    {entry.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 text-emerald-300 transition-transform duration-200',
                      isOpen ? 'rotate-180' : ''
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className='overflow-hidden px-4 pb-4'
                    >
                      <p className='text-sm text-white/70'>{entry.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          {!filteredQuestions.length && (
            <div className='p-6 text-center text-sm text-white/50'>
              No answers found. Try another keyword or contact support below.
            </div>
          )}
        </div>
      </section>

      {Object.keys(depositMethods).length > 0 && (
        <section className='space-y-4 rounded-3xl border border-white/10 bg-[#07150f] p-5'>
          <div className='flex flex-col gap-1 md:flex-row md:items-center md:justify-between'>
            <div>
              <p className='text-xs font-semibold text-emerald-200 uppercase'>
                Payment help
              </p>
              <h2 className='text-2xl font-bold text-white'>
                Depositing Methods
              </h2>
              <p className='text-sm text-white/60'>
                Detailed walk-throughs for every payment channel.
              </p>
            </div>
          </div>
          <div className='space-y-3'>
            {Object.entries(depositMethods).map(([method, faqs]) => (
              <div
                key={method}
                className='rounded-3xl border border-white/5 bg-[#0c2018]/90'
              >
                <div className='flex items-center justify-between px-4 py-3'>
                  <h3 className='text-base font-semibold text-white'>
                    {method}
                  </h3>
                  <span className='text-xs text-white/40 uppercase'>
                    {faqs.length} tips
                  </span>
                </div>
                <div className='divide-y divide-white/5'>
                  {faqs.map((entry, idx) => {
                    const id = `${method}-${idx}`;
                    const isOpen = expandedDeposit === id;
                    return (
                      <div key={id}>
                        <button
                          className='flex w-full items-center justify-between gap-4 px-4 py-3 text-left'
                          onClick={() =>
                            setExpandedDeposit((prev) =>
                              prev === id ? null : id
                            )
                          }
                        >
                          <span className='text-sm font-semibold text-white'>
                            {entry.question}
                          </span>
                          <ChevronDown
                            className={cn(
                              'h-4 w-4 text-emerald-300 transition-transform duration-200',
                              isOpen ? 'rotate-180' : ''
                            )}
                          />
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className='overflow-hidden px-4 pb-4'
                            >
                              <p className='text-sm text-white/70'>
                                {entry.answer}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className='rounded-3xl border border-white/10 bg-linear-to-r from-[#0f2c22] via-[#0b1c16] to-[#040807] p-5 shadow-lg shadow-black/20'>
        <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
          <div>
            <p className='text-xs font-semibold text-emerald-200 uppercase'>
              Still need help?
            </p>
            <h2 className='text-2xl font-bold text-white'>
              Our support heroes are online
            </h2>
            <p className='mt-1 text-sm text-white/60'>
              Live chat replies within minutes. Email/WhatsApp available 24/7.
            </p>
          </div>
          <div className='flex flex-col gap-3 md:flex-row'>
            <Link
              href='/live-chat'
              className='inline-flex items-center justify-center rounded-full bg-linear-to-r from-emerald-400 to-cyan-400 px-6 py-2 text-sm font-semibold text-black shadow-lg shadow-emerald-500/20 transition hover:opacity-90'
            >
              <LifeBuoy className='mr-2 h-4 w-4' />
              Live chat
            </Link>
            <Link
              href='mailto:support@betheven.com'
              className='inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-2 text-sm font-semibold text-white/80 transition hover:border-white/40 hover:text-white'
            >
              Email Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
