import { auth } from 'auth';
import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== 'AFFILIATE_MANAGER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const manager = await prisma.affiliateMarketer.findFirst({
      where: {
        userId: session.user.id,
        affiliateType: 'MANAGER'
      }
    });

    if (!manager) {
      return NextResponse.json(
        { error: 'Manager profile not found' },
        { status: 404 }
      );
    }

    const affiliates = await prisma.affiliateMarketer.findMany({
      where: {
        parentId: manager.id,
        affiliateType: 'AFFILIATE'
      },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true,
            createdAt: true
          }
        }
      }
    });

    const affiliatesWithStats = affiliates.map((aff) => ({
      id: aff.id,
      userId: aff.userId,
      name: aff.user.name,
      email: aff.user.email,
      promoCode: aff.promoCode,
      commissionPercentage: aff.commissionPercentage,
      isActive: aff.status === 'ACTIVE',
      joinedAt: aff.createdAt
    }));

    return NextResponse.json({ affiliates: affiliatesWithStats });
  } catch (error) {
    console.error('Error fetching affiliates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch affiliates' },
      { status: 500 }
    );
  }
}
