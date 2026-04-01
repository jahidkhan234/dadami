import { prisma } from '@/lib/db';
import console from 'console';
import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const activationSchema = z.object({
  email: z.string().email(),
  activationKey: z.string().min(1, 'Activation key is required'),
  deviceName: z.string().optional(),
  ipAddress: z.string().optional(),
  location: z.string().optional(),
  imei: z.string().optional(),
  macAddress: z.string().optional()
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log('body---->', body);
    const normalizedInput = {
      email: body.email,
      activationKey: body.activationKey ?? body.activation_key,
      deviceName: body.deviceName ?? body.device_name,
      ipAddress: body.ipAddress ?? body.ip_address,
      location: body.location,
      imei: body.imei,
      macAddress: body.macAddress ?? body.mac_address
    };

    const data = activationSchema.parse(normalizedInput);
    const device = await prisma.device.findFirst({
      where: {
        email: data.email.toLowerCase(),
        activationKey: data.activationKey.toUpperCase()
      }
    });
    if (!device) {
      console.log('Invalid activation credentials');
      return NextResponse.json(
        { status: false, message: 'Invalid activation credentials' },
        { status: 401 }
      );
    }
    if (device.isActive) {
      console.log('Device is already active');
      return NextResponse.json(
        { status: false, message: 'Device is already active' },
        { status: 401 }
      );
    }
    if (
      !device.activationKeyExpiresAt ||
      device.activationKeyExpiresAt < new Date()
    ) {
      console.log('Activation key expired');
      return NextResponse.json(
        { status: false, message: 'Activation key expired' },
        { status: 401 }
      );
    }
    // New token for device
    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const updatedDevice = await prisma.device.update({
      where: { id: device.id },
      data: {
        isActive: true,
        tokenHash,
        activationKeyExpiresAt: null,
        deviceName: data.deviceName ?? device.deviceName,
        deviceIp: data.ipAddress ?? device.deviceIp,
        deviceLocation: data.location ?? device.deviceLocation,
        imei: data.imei,
        macAddress: data.macAddress,
        lastSeen: new Date(),
        isOnline: true
      }
    });
    console.log('updatedDevice', {
      status: true,
      message: 'Device activated successfully',
      device_id: updatedDevice.id,
      token // Only once shown to app
    });
    console.log('Device activated successfully');
    return NextResponse.json(
      {
        status: true,
        message: 'Device activated successfully',
        device_id: updatedDevice.id,
        token // Only once shown to app
      },
      { status: 200 }
    );
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line no-console
      console.error('Activation Error:', error);
    }
    return NextResponse.json(
      { status: false, message: 'Server error' },
      { status: 500 }
    );
  }
}
