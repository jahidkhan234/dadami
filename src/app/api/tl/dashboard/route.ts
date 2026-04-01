import { auth } from 'auth';
import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== 'AFFILIATE_TL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const tl = await prisma.affiliateMarketer.findFirst({
      where: {
        userId: session.user.id,
        affiliateType: 'TL'
      }
    });

    if (!tl) {
      return NextResponse.json(
        { error: 'TL profile not found' },
        { status: 404 }
      );
    }

    // Get team stats
    const [
      managersCount,
      affiliatesCount,
      pendingManagerApps,
      pendingAffiliateApps
    ] = await Promise.all([
      // Count managers under this TL
      prisma.affiliateMarketer.count({
        where: { tlId: tl.id, affiliateType: 'MANAGER' }
      }),
      // Count affiliates under this TL
      prisma.affiliateMarketer.count({
        where: { tlId: tl.id, affiliateType: 'AFFILIATE' }
      }),
      // Pending manager applications
      prisma.affiliateManagerApplication.count({
        where: { assignedTlId: tl.id, status: 'PENDING' }
      }),
      // Pending affiliate applications
      prisma.affiliateApplication.count({
        where: { assignedParentId: tl.id, status: 'PENDING' }
      })
    ]);

    // Get recent activity
    const recentManagers = await prisma.affiliateMarketer.findMany({
      where: { tlId: tl.id, affiliateType: 'MANAGER' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: {
        user: { select: { name: true, email: true } }
      }
    });

    const recentApplications =
      await prisma.affiliateManagerApplication.findMany({
        where: { assignedTlId: tl.id, status: 'PENDING' },
        orderBy: { createdAt: 'desc' },
        take: 5
      });

    return NextResponse.json({
      stats: {
        managersCount,
        affiliatesCount,
        pendingManagerApps,
        pendingAffiliateApps,
        totalTeamMembers: managersCount + affiliatesCount,
        pendingApplications: pendingManagerApps + pendingAffiliateApps
      },
      tlInfo: {
        id: tl.id,
        tlCode: tl.tlCode,
        promoCode: tl.promoCode,
        commissionPercentage: tl.commissionPercentage,
        teamCommissionPct: tl.teamCommissionPct
      },
      recentManagers,
      recentApplications
    });
  } catch (error) {
    console.error('Error fetching TL dashboard:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
