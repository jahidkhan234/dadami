import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { prisma } from '@/lib/db';
import { UAParser } from 'ua-parser-js';

interface ReferralRedirectPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<{
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
  }>;
}

export default async function ReferralRedirectPage({
  params,
  searchParams
}: ReferralRedirectPageProps) {
  const { code } = await params;
  const { utm_source, utm_medium, utm_campaign } = await searchParams;

  // Track click before redirecting
  try {
    const marketer = await prisma.affiliateMarketer.findUnique({
      where: { promoCode: code },
      select: { id: true }
    });

    if (marketer) {
      const headersList = await headers();
      const userAgent = headersList.get('user-agent') || '';
      const forwardedFor = headersList.get('x-forwarded-for');
      const ipAddress =
        forwardedFor?.split(',')[0]?.trim() ||
        headersList.get('x-real-ip') ||
        'unknown';
      const referer = headersList.get('referer') || null;

      // Parse user agent
      const parser = new UAParser(userAgent);
      const browser = parser.getBrowser();
      const os = parser.getOS();
      const device = parser.getDevice();

      let deviceType = 'desktop';
      if (device.type === 'mobile') deviceType = 'mobile';
      else if (device.type === 'tablet') deviceType = 'tablet';

      await prisma.affiliateClick.create({
        data: {
          marketerId: marketer.id,
          promoCode: code,
          source: utm_source || null,
          medium: utm_medium || null,
          campaign: utm_campaign || null,
          ipAddress,
          userAgent,
          device: deviceType,
          browser: browser.name || null,
          os: os.name || null,
          referrer: referer,
          landingPage: `/ref/${code}`,
          converted: false
        }
      });
    }
  } catch (error) {
    console.error('Click tracking error:', error);
    // Don't block redirect on tracking error
  }

  // Redirect to registration with promo code
  redirect(`/auth/register?promo=${encodeURIComponent(code)}`);
}

// Generate metadata for SEO
export async function generateMetadata({ params }: ReferralRedirectPageProps) {
  const { code } = await params;
  return {
    title: `Join BetHeven with code ${code}`,
    description: `Register using referral code ${code} and get exclusive bonuses!`
  };
}
