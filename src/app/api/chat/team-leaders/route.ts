import { prisma } from '@/lib/db';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { NextResponse } from 'next/server';

// GET - Get list of TLs for assignment dropdown
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin =
      session.user.role === UserRole.ADMIN ||
      session.user.role === UserRole.SUPER_ADMIN;

    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get all users with AFFILIATE_TL role
    const tls = await prisma.user.findMany({
      where: {
        role: UserRole.AFFILIATE_TL,
        isActive: true
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true
      },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json(tls);
  } catch (error) {
    console.error('Error fetching team leaders:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
