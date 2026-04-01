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

    const managers = await prisma.affiliateMarketer.findMany({
      where: {
        tlId: tl.id,
        affiliateType: 'MANAGER'
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            createdAt: true
          }
        },
        _count: {
          select: {
            children: true // Count of affiliates under each manager
          }
        }
      }
    });

    const managersWithStats = managers.map((manager) => ({
      id: manager.id,
      userId: manager.userId,
      name: manager.user.name,
      email: manager.user.email,
      promoCode: manager.promoCode,
      commissionPercentage: manager.commissionPercentage,
      isActive: manager.status === 'ACTIVE',
      affiliatesCount: manager._count.children,
      joinedAt: manager.createdAt
    }));

    return NextResponse.json({ managers: managersWithStats });
  } catch (error) {
    console.error('Error fetching managers:', error);
    return NextResponse.json(
      { error: 'Failed to fetch managers' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== 'AFFILIATE_TL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { managerId, action, commissionPercentage } = body;

    if (!managerId || !action) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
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

    const manager = await prisma.affiliateMarketer.findFirst({
      where: {
        id: managerId,
        tlId: tl.id,
        affiliateType: 'MANAGER'
      }
    });

    if (!manager) {
      return NextResponse.json({ error: 'Manager not found' }, { status: 404 });
    }

    if (action === 'toggle_status') {
      const newStatus = manager.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      await prisma.affiliateMarketer.update({
        where: { id: managerId },
        data: { status: newStatus }
      });

      return NextResponse.json({
        success: true,
        message: `Manager ${manager.status === 'ACTIVE' ? 'deactivated' : 'activated'}`
      });
    } else if (
      action === 'update_commission' &&
      commissionPercentage !== undefined
    ) {
      await prisma.affiliateMarketer.update({
        where: { id: managerId },
        data: { commissionPercentage }
      });

      return NextResponse.json({
        success: true,
        message: 'Commission updated'
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error updating manager:', error);
    return NextResponse.json(
      { error: 'Failed to update manager' },
      { status: 500 }
    );
  }
}
