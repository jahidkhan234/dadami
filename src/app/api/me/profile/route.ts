import { prisma } from '@/lib/db';
import { auth } from 'auth';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const {
      userId,
      name,
      phone,
      address,
      city,
      gender,
      nationality,
      dateOfBirth
    } = await request.json();
    if (!name || userId !== session.user.id) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const sanitizedPhone =
      typeof phone === 'string' && phone.trim().length > 0
        ? phone.trim()
        : null;
    const sanitizedAddress =
      typeof address === 'string' && address.trim().length > 0
        ? address.trim()
        : null;
    const sanitizedCity =
      typeof city === 'string' && city.trim().length > 0 ? city.trim() : null;
    const sanitizedGender =
      typeof gender === 'string' && gender.trim().length > 0
        ? gender.trim()
        : null;
    const sanitizedNationality =
      typeof nationality === 'string' && nationality.trim().length > 0
        ? nationality.trim()
        : null;
    const sanitizedDob =
      typeof dateOfBirth === 'string' && dateOfBirth.trim().length > 0
        ? new Date(dateOfBirth)
        : null;

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: name.toString().trim(),
        phone: sanitizedPhone,
        address: sanitizedAddress,
        city: sanitizedCity,
        gender: sanitizedGender,
        nationality: sanitizedNationality,
        dateOfBirth: sanitizedDob
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
