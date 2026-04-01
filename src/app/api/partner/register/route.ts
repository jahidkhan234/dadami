import { prisma } from '@/lib/db';
import { generateReferralCode, saltAndHashPassword } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores allowed'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(7, 'Phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  tlCode: z.string().min(2, 'TL Code is required'),
  messengerType: z.string().optional(),
  messengerUsername: z.string().optional(),
  country: z.string().optional(),
  paymentMethod: z.string().optional(),
  paymentAccount: z.string().optional()
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = registerSchema.parse(body);

    const usernameNormalized = data.username.trim().toLowerCase();

    // Find the TL by tlCode
    const tl = await prisma.affiliateMarketer.findFirst({
      where: {
        OR: [
          { tlCode: data.tlCode.toUpperCase(), affiliateType: 'TL' },
          {
            promoCode: data.tlCode.toUpperCase(),
            affiliateType: { in: ['TL', 'MANAGER'] },
            status: 'ACTIVE'
          }
        ]
      },
      include: { user: true }
    });

    if (!tl) {
      return NextResponse.json(
        { error: 'Invalid TL / Manager code. Please check and try again.' },
        { status: 400 }
      );
    }

    // Check for existing user with same username
    const existingUser = await prisma.user.findFirst({
      where: { username: usernameNormalized }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'Username is already taken.' },
        { status: 409 }
      );
    }

    // Check for existing user with same email
    const existingEmail = await prisma.user.findFirst({
      where: { email: data.email.trim().toLowerCase() }
    });

    if (existingEmail) {
      return NextResponse.json(
        { error: 'Email is already registered.' },
        { status: 409 }
      );
    }

    // Check for existing pending/approved application
    const existingApp = await prisma.affiliateApplication.findFirst({
      where: {
        email: data.email.trim().toLowerCase(),
        status: { in: ['PENDING', 'APPROVED'] }
      }
    });

    if (existingApp) {
      return NextResponse.json(
        { error: 'An application with this email already exists.' },
        { status: 409 }
      );
    }

    // Determine how to register based on TL type
    const isTL = tl.affiliateType === 'TL';
    const isManager = tl.affiliateType === 'MANAGER';

    // Hash password
    const hashedPassword = await saltAndHashPassword(data.password);

    // Generate promo code for the new affiliate
    const promoCode =
      usernameNormalized.toUpperCase().slice(0, 8) +
      Math.floor(Math.random() * 100);
    const myReferralCode = generateReferralCode();

    // Build social links from messenger info
    const socialLinks: Record<string, string> = {};
    if (data.messengerType && data.messengerUsername) {
      socialLinks[data.messengerType] = data.messengerUsername;
    }

    // Build message from extra fields
    const messageParts: string[] = [];
    if (data.messengerType)
      messageParts.push(
        `Messenger: ${data.messengerType} — ${data.messengerUsername || ''}`
      );
    if (data.country) messageParts.push(`Country: ${data.country}`);
    if (data.paymentMethod)
      messageParts.push(
        `Payment: ${data.paymentMethod} → ${data.paymentAccount || ''}`
      );

    // Create user + affiliate in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create the User
      const user = await tx.user.create({
        data: {
          name: data.name.trim(),
          username: usernameNormalized,
          email: data.email.trim().toLowerCase(),
          phone: data.phone.trim(),
          password: hashedPassword,
          role: 'AFFILIATE',
          myReferralCode,
          currency: 'BDT',
          isActive: true
        }
      });

      // 2. Determine parent
      let parentId: string | null = null;
      let tlId: string | null = null;

      if (isTL) {
        // TL code was used directly, assign under TL
        tlId = tl.id;
        parentId = null; // direct under TL
      } else if (isManager) {
        // Manager code used, assign under manager, take TL from manager
        parentId = tl.id;
        tlId = tl.tlId;
      }

      // 3. Create AffiliateMarketer record
      const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://betheven.com';

      const marketer = await tx.affiliateMarketer.create({
        data: {
          userId: user.id,
          affiliateType: 'AFFILIATE',
          commissionPercentage: 25,
          promoCode: promoCode.toUpperCase(),
          referralLink: `${baseUrl}/ref/${promoCode.toUpperCase()}`,
          status: 'ACTIVE',
          parentId,
          tlId,
          socialLinks:
            Object.keys(socialLinks).length > 0 ? socialLinks : undefined,
          metadata:
            messageParts.length > 0
              ? { extraInfo: messageParts.join(' | ') }
              : undefined
        }
      });

      // 4. Create AffiliateWallet
      await tx.affiliateWallet.create({
        data: {
          marketerId: marketer.id,
          balance: 0,
          totalEarned: 0,
          totalWithdrawn: 0,
          status: 'ACTIVE'
        }
      });

      // 5. Also save the application for record
      await tx.affiliateApplication.create({
        data: {
          assignedParentId: parentId || tl.id,
          parentCode: data.tlCode.toUpperCase(),
          fullName: data.name.trim(),
          email: data.email.trim().toLowerCase(),
          phone: data.phone.trim(),
          socialLinks: Object.keys(socialLinks).length > 0 ? socialLinks : {},
          trafficSource: data.messengerType || 'Direct',
          message: messageParts.join(' | ') || null,
          status: 'APPROVED'
        }
      });

      return { user, marketer };
    });

    return NextResponse.json({
      success: true,
      message: 'Registration successful! You can now sign in.',
      userId: result.user.id,
      promoCode: result.marketer.promoCode,
      username: result.user.username
    });
  } catch (error: any) {
    console.error('Partner registration error:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message || 'Invalid form data' },
        { status: 400 }
      );
    }

    // Prisma unique constraint errors
    if (error?.code === 'P2002') {
      const target = error?.meta?.target as string[];
      if (target?.includes('username')) {
        return NextResponse.json(
          { error: 'Username is already taken.' },
          { status: 409 }
        );
      }
      if (target?.includes('email')) {
        return NextResponse.json(
          { error: 'Email is already registered.' },
          { status: 409 }
        );
      }
      if (target?.includes('promoCode')) {
        return NextResponse.json(
          { error: 'Please try again (promo code collision).' },
          { status: 409 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Registration failed. Please try again.' },
      { status: 500 }
    );
  }
}
