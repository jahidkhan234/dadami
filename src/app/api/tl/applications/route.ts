import { auth } from 'auth';
import { prisma } from '@/lib/db';
import { PartnerApplicationStatus } from '@prisma/client';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== 'AFFILIATE_TL') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get TL's affiliate marketer record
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

    // Get all manager applications for this TL
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get('status');
    const status = statusParam as PartnerApplicationStatus | undefined;

    const applications = await prisma.affiliateManagerApplication.findMany({
      where: {
        assignedTlId: tl.id,
        ...(status && { status })
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ applications });
  } catch (error) {
    console.error('Error fetching applications:', error);
    return NextResponse.json(
      { error: 'Failed to fetch applications' },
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
    const { applicationId, action, commissionPercentage } = body;

    if (!applicationId || !action) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get TL's affiliate marketer record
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

    // Get the application
    const application = await prisma.affiliateManagerApplication.findFirst({
      where: {
        id: applicationId,
        assignedTlId: tl.id,
        status: 'PENDING'
      }
    });

    if (!application) {
      return NextResponse.json(
        { error: 'Application not found or already processed' },
        { status: 404 }
      );
    }

    if (action === 'approve') {
      // Create user account for the new manager
      const username = application.email.split('@')[0] + '_mgr';
      const tempPassword = Math.random().toString(36).slice(-8);

      // Use transaction to create user and affiliate marketer
      const result = await prisma.$transaction(async (tx) => {
        // Create user
        const newUser = await tx.user.create({
          data: {
            name: application.fullName,
            email: application.email,
            username,
            password: tempPassword, // Should be hashed in production
            role: 'AFFILIATE_MANAGER',
            emailVerified: true
          }
        });

        // Generate promo code and referral link
        const promoCode = `MGR${Date.now().toString(36).toUpperCase()}`;
        const referralLink = `/register?ref=${promoCode}`;

        // Create affiliate marketer record
        const manager = await tx.affiliateMarketer.create({
          data: {
            userId: newUser.id,
            promoCode,
            referralLink,
            affiliateType: 'MANAGER',
            parentId: tl.id,
            tlId: tl.id,
            commissionPercentage: commissionPercentage || 30,
            status: 'ACTIVE'
          }
        });

        // Update application status
        await tx.affiliateManagerApplication.update({
          where: { id: applicationId },
          data: {
            status: 'APPROVED',
            reviewedAt: new Date(),
            reviewedBy: session.user?.id
          }
        });

        return { user: newUser, manager, tempPassword };
      });

      // TODO: Send email with credentials

      return NextResponse.json({
        success: true,
        message: 'Manager approved and account created',
        credentials: {
          email: result.user.email,
          username: result.user.username,
          tempPassword: result.tempPassword
        }
      });
    } else if (action === 'reject') {
      await prisma.affiliateManagerApplication.update({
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
    console.error('Error processing application:', error);
    return NextResponse.json(
      { error: 'Failed to process application' },
      { status: 500 }
    );
  }
}
