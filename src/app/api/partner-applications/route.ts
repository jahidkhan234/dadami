import { prisma } from '@/lib/db';
import { Prisma } from '@prisma/client';
import { auth } from 'auth';
import { NextResponse, type NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const applicantUserId =
      session?.user?.id && (session.user as { role?: string }).role === 'USER'
        ? session.user.id
        : null;

    const body = await req.json();
    const fullName = String(body.fullName || '').trim();
    const email = String(body.email || '')
      .trim()
      .toLowerCase();
    const phone = String(body.phone || '').trim();
    const website = body.website ? String(body.website).trim() : null;
    const trafficSource = String(body.trafficSource || '').trim();
    const message = body.message ? String(body.message).trim() : null;
    const paymentMethod = body.paymentMethod
      ? String(body.paymentMethod).trim()
      : null;
    const social = body.socialLinks ?? null; // JSON

    if (!fullName || !email || !phone || !trafficSource) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Email/phone must not belong to any existing user account
    const orConditions: { email?: string; phone?: string }[] = [{ email }];
    if (phone) orConditions.push({ phone });
    const existingUser = await prisma.user.findFirst({
      where: { OR: orConditions },
      select: { id: true, email: true, phone: true }
    });
    if (existingUser) {
      const msg =
        existingUser.email === email
          ? 'এই ইমেইল দিয়ে ইতিমধ্যে অ্যাকাউন্ট রয়েছে।'
          : 'এই ফোন নম্বর দিয়ে ইতিমধ্যে অ্যাকাউন্ট রয়েছে।';
      return NextResponse.json({ success: false, error: msg }, { status: 409 });
    }

    // De-dup: prevent multiple pending applications for same email/phone
    const existing = await prisma.partnerApplication.findFirst({
      where: {
        status: 'PENDING',
        OR: [{ email }, { phone }]
      },
      select: { id: true }
    });
    if (existing) {
      return NextResponse.json(
        {
          success: false,
          error: 'এই ইমেইল বা নম্বর দিয়ে ইতিমধ্যে একটি আবেদন পেন্ডিং আছে।'
        },
        { status: 409 }
      );
    }

    // Preserve original message and store structured fields for admin in message JSON.
    const structuredMessage =
      paymentMethod || social
        ? JSON.stringify(
            {
              message: message || null,
              paymentMethod,
              socialLinks: social
            },
            null,
            0
          )
        : message || null;

    await prisma.partnerApplication.create({
      data: {
        applicantUserId: applicantUserId ?? undefined,
        fullName,
        email,
        phone,
        website: website || null,
        trafficSource,
        message: structuredMessage
      }
    });

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Partner application error:', e);
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      return NextResponse.json(
        { success: false, error: 'Database error' },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
