import SettingsPageClient from '@/app/(web)/menu/settings/_components/settings-page.client';
import { prisma } from '@/lib/db';
import { auth } from 'auth';
import { redirect } from 'next/navigation';

const SettingsPage = async () => {
  const session = await auth();
  if (!session?.user) redirect('/');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      username: true,
      name: true,
      email: true,
      emailVerified: true,
      phone: true,
      address: true,
      city: true,
      gender: true,
      nationality: true,
      dateOfBirth: true,
      agentProfile: {
        select: {
          dateOfBirth: true,
          country: true
        }
      }
    }
  });

  if (!user) redirect('/');

  const country = user.agentProfile?.country ?? 'Bangladesh';
  const countryFlag = country === 'Bangladesh' ? '🇧🇩' : '🌐';
  const formattedDob = await formatDate(user.agentProfile?.dateOfBirth);

  return (
    <SettingsPageClient
      data={{
        name: user.name,
        id: user.id,
        username: user.username,
        email: user.email,
        emailVerified: user.emailVerified,
        phone: user.phone,
        address: user.address,
        city: user.city,
        gender: user.gender,
        nationality: user.nationality,
        dateOfBirth: user.dateOfBirth?.toISOString() ?? null,
        country,
        countryFlag,
        formattedDob
      }}
    />
  );
};

const formatDate = async (raw?: string | null) => {
  const { getTranslations } = await import('next-intl/server');
  const t = await getTranslations('BettingHomePage');
  if (!raw) return t('settings.mainData.addDateOfBirth');
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return new Intl.DateTimeFormat('en-GB').format(parsed);
};

export default SettingsPage;
