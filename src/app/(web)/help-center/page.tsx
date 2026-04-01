import { auth } from 'auth';
import { getLocale } from 'next-intl/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import Header from '../_components/header';
import HelpCenterClient from './_components/help-center.client';

export default async function HelpCenterPage() {
  const session = await auth();
  const locale = await getLocale();
  const initialLang = locale.startsWith('bn') ? 'bn' : 'en';

  const loadMessages = async (lng: 'en' | 'bn') => {
    const filePath = path.join(process.cwd(), 'messages', `${lng}.json`);
    const raw = await readFile(filePath, 'utf-8');
    return JSON.parse(raw);
  };

  const [enMessages, bnMessages] = await Promise.all([
    loadMessages('en'),
    loadMessages('bn')
  ]);

  const dataByLang = {
    en: {
      help_center: (enMessages as any)?.help_center ?? {},
      depositMethods: (enMessages as any)?.['Depositing Methods'] ?? {}
    },
    bn: {
      help_center: (bnMessages as any)?.help_center ?? {},
      depositMethods: (bnMessages as any)?.['Depositing Methods'] ?? {}
    }
  };

  return (
    <section
      className={`min-h-screen bg-[#081612] text-white ${session?.user?.id && 'pb-16'}`}
    >
      <Header showNavigation={false} />
      <div className='mx-auto w-full max-w-3xl px-4 pt-4 pb-16'>
        <HelpCenterClient
          initialLang={initialLang}
          dataByLang={dataByLang}
          isAuthenticated={!!session?.user}
        />
      </div>
    </section>
  );
}
