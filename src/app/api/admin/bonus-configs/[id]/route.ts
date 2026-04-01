import { prisma } from '@/lib/db';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { NextRequest, NextResponse } from 'next/server';

export async function DELETE(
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

    await prisma.bonusConfig.delete({
      where: { id }
    });

    return NextResponse.json({
      success: true,
      message: 'Bonus config deleted successfully'
    });
  } catch (error) {
    console.error('Delete bonus config error:', error);
    return NextResponse.json(
      { error: 'Failed to delete bonus config' },
      { status: 500 }
    );
  }
}
