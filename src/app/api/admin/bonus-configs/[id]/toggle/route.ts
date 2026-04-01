import { prisma } from '@/lib/db';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { NextRequest, NextResponse } from 'next/server';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = session.user as { role: string };
    if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = await params;

    const config = await prisma.bonusConfig.findUnique({
      where: { id }
    });

    if (!config) {
      return NextResponse.json(
        { error: 'Bonus config not found' },
        { status: 404 }
      );
    }

    const updated = await prisma.bonusConfig.update({
      where: { id },
      data: {
        isActive: !config.isActive
      }
    });

    return NextResponse.json({
      success: true,
      config: {
        ...updated,
        amount: updated.amount.toNumber(),
        percentage: updated.percentage?.toNumber() ?? null
      }
    });
  } catch (error) {
    console.error('Toggle bonus config error:', error);
    return NextResponse.json(
      { error: 'Failed to toggle bonus config' },
      { status: 500 }
    );
  }
}
