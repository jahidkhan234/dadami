import { auth } from 'auth';
import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (
      !session?.user ||
      !session.user.role ||
      !['AFFILIATE_MANAGER', 'AFFILIATE'].includes(session.user.role)
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const affiliate = await prisma.affiliateMarketer.findFirst({
      where: { userId: session.user.id }
    });

    if (!affiliate) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const isManager = session.user.role === 'AFFILIATE_MANAGER';

    // Base stats
    const [pendingApplications] = await Promise.all([
      isManager
        ? prisma.affiliateApplication.count({
            where: { assignedParentId: affiliate.id, status: 'PENDING' }
          })
        : Promise.resolve(0)
    ]);

    // If manager, get team affiliates count
    let affiliatesCount = 0;
    if (isManager) {
      affiliatesCount = await prisma.affiliateMarketer.count({
        where: { parentId: affiliate.id, affiliateType: 'AFFILIATE' }
      });
    }

    // Get TL info
    let tlInfo = null;
    if (affiliate.tlId) {
      const tl = await prisma.affiliateMarketer.findFirst({
        where: { id: affiliate.tlId },
        include: {
          user: { select: { name: true } }
        }
      });
      if (tl) {
        tlInfo = {
          name: tl.user.name,
          tlCode: tl.tlCode
        };
      }
    }

    // Get parent info (for affiliates under managers)
    let parentInfo = null;
    if (affiliate.parentId && affiliate.parentId !== affiliate.tlId) {
      const parent = await prisma.affiliateMarketer.findFirst({
        where: { id: affiliate.parentId },
        include: {
          user: { select: { name: true } }
        }
      });
      if (parent) {
        parentInfo = {
          name: parent.user.name,
          promoCode: parent.promoCode
        };
      }
    }

    return NextResponse.json({
      profile: {
        id: affiliate.id,
        promoCode: affiliate.promoCode,
        affiliateType: affiliate.affiliateType,
        commissionPercentage: affiliate.commissionPercentage,
        isActive: affiliate.status === 'ACTIVE'
      },
      stats: {
        directReferrals: 0,
        activeReferrals: 0,
        pendingApplications,
        affiliatesCount: isManager ? affiliatesCount : undefined
      },
      tlInfo,
      parentInfo
    });
  } catch (error) {
    console.error('Error fetching partner dashboard:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
      { status: 500 }
    );
  }
}
