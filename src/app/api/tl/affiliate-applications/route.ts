import { auth } from 'auth';
import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (
      !session?.user ||
      !session.user.role ||
      !['AFFILIATE_TL', 'AFFILIATE_MANAGER'].includes(session.user.role)
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const affiliate = await prisma.affiliateMarketer.findFirst({
      where: { userId: session.user.id }
    });

    if (!affiliate) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;

    let whereClause: any = {};
    if (status) {
      whereClause.status = status;
    }

    if (session.user.role === 'AFFILIATE_TL') {
      // TL sees all applications assigned to them
      whereClause.assignedParentId = affiliate.id;
    } else {
      // Manager only sees applications assigned to them
      whereClause.assignedParentId = affiliate.id;
    }

    const applications = await prisma.affiliateApplication.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        assignedParent: {
          include: { user: { select: { name: true } } }
        }
      }
    });

    return NextResponse.json({ applications });
  } catch (error) {
    console.error('Error fetching affiliate applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();

    if (
      !session?.user ||
      !session.user.role ||
      !['AFFILIATE_TL', 'AFFILIATE_MANAGER'].includes(session.user.role)
    ) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { applicationId, action, commissionPercentage, assignToManagerId } =
      body;

    if (!applicationId || !action) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const affiliate = await prisma.affiliateMarketer.findFirst({
      where: { userId: session.user.id }
    });

    if (!affiliate) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Build the where clause based on role
    const whereClause: any = {
      id: applicationId,
      status: 'PENDING',
      assignedParentId: affiliate.id
    };

    const application = await prisma.affiliateApplication.findFirst({
      where: whereClause
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found or already processed' },
        { status: 404 }
      );
    }

    if (action === 'approve') {
      const username = application.email.split('@')[0] + '_aff';
      const tempPassword = Math.random().toString(36).slice(-8);

      const result = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            name: application.fullName,
            email: application.email,
            username,
            password: tempPassword,
            role: 'AFFILIATE',
            emailVerified: true
          }
        });

        const promoCode = `AFF${Date.now().toString(36).toUpperCase()}`;
        const referralLink = `/register?ref=${promoCode}`;

        // Determine parent and TL
        let parentId = affiliate.id;
        let tlId =
          affiliate.affiliateType === 'TL' ? affiliate.id : affiliate.tlId;

        // If TL is approving and wants to assign to a manager
        if (session.user.role === 'AFFILIATE_TL' && assignToManagerId) {
          parentId = assignToManagerId;
        }

        // Check if this affiliate was referred by another affiliate
        const metadata = application.metadata as any;
        const referredByMarketerId = metadata?.referringAffiliateId ?? null;

        const newAffiliate = await tx.affiliateMarketer.create({
          data: {
            userId: newUser.id,
            promoCode,
            referralLink,
            affiliateType: 'AFFILIATE',
            parentId,
            tlId,
            referredByMarketerId,
            commissionPercentage: commissionPercentage || 25,
            status: 'ACTIVE'
          }
        });

        await tx.affiliateApplication.update({
          where: { id: applicationId },
          data: {
            status: 'APPROVED',
            reviewedAt: new Date(),
            reviewedBy: session.user?.id
          }
        });

        return { user: newUser, affiliate: newAffiliate, tempPassword };
      });

      return NextResponse.json({
        success: true,
        message: 'Affiliate approved and account created',
        credentials: {
          email: result.user.email,
          username: result.user.username,
          tempPassword: result.tempPassword
        }
      });
    } else if (action === 'reject') {
      await prisma.affiliateApplication.update({
        where: { id: applicationId },
        data: {
          status: 'REJECTED',
          reviewedAt: new Date(),
          reviewedBy: session.user?.id
        }
      });

      return NextResponse.json({
        success: true,
        message: 'Application rejected'
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error processing affiliate application:', error);
    return NextResponse.json(
      { error: 'Failed to process application' },
      { status: 500 }
    );
  }
}
