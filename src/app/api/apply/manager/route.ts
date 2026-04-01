import { prisma } from '@/lib/db';
import { saltAndHashPassword } from '@/lib/utils';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const applicationSchema = z.object({
  tlCode: z.string().min(2, 'TL Code is required'),
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores allowed'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(10, 'Phone number is required'),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  trafficSource: z.string().min(2, 'Please describe your traffic sources'),
  experience: z.string().min(10, 'Please describe your experience'),
  expectedTeamSize: z.string().min(1, 'Expected team size is required'),
  message: z.string().optional()
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const data = applicationSchema.parse(body);

    // Find the TL by tlCode
    const tl = await prisma.affiliateMarketer.findFirst({
      where: {
        tlCode: data.tlCode.toUpperCase(),
        affiliateType: 'TL'
      },
      include: {
        user: true
      }
    });

    if (!tl) {
      return NextResponse.json(
        { error: 'Invalid TL Code. Please check and try again.' },
        { status: 400 }
      );
    }

    // Check for existing user with same username
    const existingUser = await prisma.user.findFirst({
      where: {
        username: data.username.toLowerCase()
      }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'This username is already taken. Please choose another.' },
        { status: 400 }
      );
    }

    // Check for existing application with same email
    const existingApplication =
      await prisma.affiliateManagerApplication.findFirst({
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

    // Check for existing application with same username
    const existingUsernameApp =
      await prisma.affiliateManagerApplication.findFirst({
        where: {
          username: data.username.toLowerCase(),
          status: { in: ['PENDING', 'APPROVED'] }
        }
      });

    if (existingUsernameApp) {
      return NextResponse.json(
        { error: 'An application with this username already exists.' },
        { status: 400 }
      );
    }

    // Hash the password
    const hashedPassword = await saltAndHashPassword(data.password);

    // Create the application
    const application = await prisma.affiliateManagerApplication.create({
      data: {
        assignedTlId: tl.id,
        tlCode: data.tlCode.toUpperCase(),
        fullName: data.fullName,
        email: data.email,
        username: data.username.toLowerCase(),
        password: hashedPassword,
        phone: data.phone,
        website: data.website || null,
        trafficSource: data.trafficSource,
        experience: data.experience,
        teamSize: parseInt(data.expectedTeamSize) || null,
        message: data.message || null,
        status: 'PENDING'
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully',
      applicationId: application.id
    });
  } catch (error) {
    console.error('Manager application error:', error);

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
  return NextResponse.json({ message: 'Manager application endpoint' });
}
