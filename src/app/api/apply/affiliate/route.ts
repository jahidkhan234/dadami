import { prisma } from '@/lib/db';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const applicationSchema = z.object({
  managerCode: z.string().optional(),
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  trafficSource: z.string().min(1, 'Traffic source is required'),
  socialLinks: z.record(z.string(), z.string()).optional(),
  message: z.string().optional()
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = applicationSchema.parse(body);

    let assignedParentId: string | null = null;
    let referringAffiliateId: string | null = null;
    let parentCode: string | null = null;

    // If manager/TL code provided, find the referrer
    if (data.managerCode) {
      parentCode = data.managerCode.toUpperCase();

      // First try to find as TL code
      const tl = await prisma.affiliateMarketer.findFirst({
        where: {
          tlCode: parentCode,
          affiliateType: 'TL'
        }
      });

      if (tl) {
        assignedParentId = tl.id;
      } else {
        // Try to find by promo code (could be TL, manager, or affiliate)
        const marketer = await prisma.affiliateMarketer.findFirst({
          where: {
            promoCode: parentCode,
            status: 'ACTIVE'
          }
        });

        if (marketer) {
          if (
            marketer.affiliateType === 'TL' ||
            marketer.affiliateType === 'MANAGER'
          ) {
            // TL or Manager code - assign as parent
            assignedParentId = marketer.id;
          } else {
            // Regular affiliate code - this is an affiliate-to-affiliate referral
            referringAffiliateId = marketer.id;
            // If the referring affiliate has a parent (manager), use that as parent
            if (marketer.parentId) {
              assignedParentId = marketer.parentId;
            }
          }
        }
      }
    }

    // Check for existing application with same email
    const existingApplication = await prisma.affiliateApplication.findFirst({
      where: {
        email: data.email,
        status: { in: ['PENDING', 'APPROVED'] }
      }
    });

    if (existingApplication) {
      return NextResponse.json(
        { error: 'An application with this email already exists.' },
        { status: 400 }
      );
    }

    // Create the application with referringAffiliateId stored in metadata
    const application = await prisma.affiliateApplication.create({
      data: {
        assignedParentId,
        parentCode,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone || null,
        socialLinks: data.socialLinks || {},
        trafficSource: data.trafficSource,
        message: data.message || null,
        status: 'PENDING',
        metadata: referringAffiliateId ? { referringAffiliateId } : undefined
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully',
      applicationId: application.id
    });
  } catch (error) {
    console.error('Affiliate application error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message || 'Invalid form data' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to submit application. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({ message: 'Affiliate application endpoint' });
}
