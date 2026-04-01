import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { headers } from 'next/headers';
import { UAParser } from 'ua-parser-js';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { promoCode, source, medium, campaign, referrer, landingPage } = body;

    if (!promoCode) {
      return NextResponse.json(
        { error: 'Promo code required' },
        { status: 400 }
      );
    }

    // Find affiliate by promo code
    const marketer = await prisma.affiliateMarketer.findUnique({
      where: { promoCode },
      select: { id: true }
    });

    if (!marketer) {
      return NextResponse.json(
        { error: 'Invalid promo code' },
        { status: 404 }
      );
    }

    // Get request headers for tracking
    const headersList = await headers();
    const userAgent = headersList.get('user-agent') || '';
    const forwardedFor = headersList.get('x-forwarded-for');
    const ipAddress =
      forwardedFor?.split(',')[0]?.trim() ||
      headersList.get('x-real-ip') ||
      'unknown';

    // Parse user agent
    const parser = new UAParser(userAgent);
    const browser = parser.getBrowser();
    const os = parser.getOS();
    const device = parser.getDevice();

    let deviceType = 'desktop';
    if (device.type === 'mobile') deviceType = 'mobile';
    else if (device.type === 'tablet') deviceType = 'tablet';

    // Create click record
    const click = await prisma.affiliateClick.create({
      data: {
        marketerId: marketer.id,
        promoCode,
        source: source || null,
        medium: medium || null,
        campaign: campaign || null,
        ipAddress,
        userAgent,
        device: deviceType,
        browser: browser.name || null,
        os: os.name || null,
        referrer: referrer || null,
        landingPage: landingPage || null,
        converted: false
      }
    });

    return NextResponse.json({
      success: true,
      clickId: click.id
    });
  } catch (error) {
    console.error('Track click error:', error);
    return NextResponse.json(
      { error: 'Failed to track click' },
      { status: 500 }
    );
  }
}

// GET endpoint to retrieve click stats for an affiliate
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const promoCode = searchParams.get('promoCode');
    const period = searchParams.get('period') || 'today';

    if (!promoCode) {
      return NextResponse.json(
        { error: 'Promo code required' },
        { status: 400 }
      );
    }

    // Calculate date range
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'today':
        startDate = new Date(now);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'yesterday':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 1);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'this_week':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'this_month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'last_30_days':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 30);
        break;
      default:
        startDate = new Date(now);
        startDate.setHours(0, 0, 0, 0);
    }

    // Get clicks for period
    const clicks = await prisma.affiliateClick.count({
      where: {
        promoCode,
        clickedAt: { gte: startDate }
      }
    });

    const conversions = await prisma.affiliateClick.count({
      where: {
        promoCode,
        clickedAt: { gte: startDate },
        converted: true
      }
    });

    // Get device breakdown
    const deviceStats = await prisma.affiliateClick.groupBy({
      by: ['device'],
      where: {
        promoCode,
        clickedAt: { gte: startDate }
      },
      _count: true
    });

    // Get source breakdown
    const sourceStats = await prisma.affiliateClick.groupBy({
      by: ['source'],
      where: {
        promoCode,
        clickedAt: { gte: startDate },
        source: { not: null }
      },
      _count: true,
      orderBy: { _count: { source: 'desc' } },
      take: 5
    });

    return NextResponse.json({
      success: true,
      data: {
        totalClicks: clicks,
        conversions,
        conversionRate:
          clicks > 0 ? ((conversions / clicks) * 100).toFixed(2) : '0.00',
        devices: deviceStats.reduce(
          (acc, d) => {
            acc[d.device || 'unknown'] = d._count;
            return acc;
          },
          {} as Record<string, number>
        ),
        sources: sourceStats.map((s) => ({
          source: s.source || 'direct',
          count: s._count
        }))
      }
    });
  } catch (error) {
    console.error('Get click stats error:', error);
    return NextResponse.json({ error: 'Failed to get stats' }, { status: 500 });
  }
}
