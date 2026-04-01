// example: src/app/api/sms/ingest/route.ts (jekhane POST ache oikhane use korba)
import { prisma } from '@/lib/db';
import { isValidPaymentSms, parseSms } from '@/lib/payment/smsParser';
import crypto from 'crypto';
import { NextResponse } from 'next/server';

async function authenticateDevice(headers: Headers) {
  const id = headers.get('DEVICE-ID');
  const token = headers.get('DEVICE-TOKEN');
  if (!id || !token) return null;

  const device = await prisma.device.findUnique({
    where: { id }
  });

  if (!device || !device.isActive) return null;

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  if (tokenHash !== device.tokenHash) {
    return null;
  }

  // last seen update (best effort)
  await prisma.device
    .update({
      where: { id: device.id },
      data: { lastSeen: new Date() }
    })
    .catch(() => {});

  return device;
}

export async function POST(req: Request) {
  try {
    console.log('req--->', req);
    const device = await authenticateDevice(req.headers);
    if (!device) {
      console.log('Invalid device credentials');
      return NextResponse.json(
        { status: false, message: 'Invalid device credentials' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { raw_text, sender, received_at } = body;

    if (!raw_text || !sender || !received_at) {
      console.log('Invalid request format');
      console.log('body--->', body);
      return NextResponse.json(
        { status: false, message: 'Invalid request format' },
        { status: 400 }
      );
    }

    const receivedAt = new Date(received_at);

    // 1️⃣ Parse SMS
    const parsed = parseSms(raw_text, sender);

    // 2️⃣ Intelligent filter – non-payment SMS ignore
    if (!isValidPaymentSms(raw_text, parsed)) {
      console.log('Non-payment SMS ignored');
      // Optional: device stats update (ignored count etc.) – chaile add koro
      await prisma.device
        .update({
          where: { id: device.id },
          data: {
            lastSeen: new Date()
            // totalSmsProcessed: { increment: 1 }, // chaile ignore gularo count korte paro
          }
        })
        .catch(() => {});

      return NextResponse.json(
        {
          status: true,
          message: 'Non-payment SMS ignored'
        },
        { status: 200 }
      );
    }

    // 3️⃣ Try to match payout account (agent number)
    let payoutAccountId: string | undefined;
    if (parsed.receiverNumber) {
      const payoutAccount = await prisma.agentPayoutAccount.findFirst({
        where: {
          accountNumber: parsed.receiverNumber
        },
        select: { id: true }
      });
      payoutAccountId = payoutAccount?.id;
    }

    console.log('parsed--->', parsed);

    // 4️⃣ Save SMS log (only for valid payment SMS)
    const smsLog = await prisma.smsLog.create({
      data: {
        deviceId: device.id,
        payoutAccountId,
        rawText: raw_text,
        sender,
        detectedMethod: parsed.method ?? undefined,
        detectedAmount: parsed.amount ?? undefined,
        detectedPayer: parsed.payerNumber ?? undefined,
        detectedReceiver: parsed.receiverNumber ?? undefined,
        detectedTrx: parsed.trx ?? undefined,
        receivedAt
      }
    });

    // 5️⃣ Update device stats
    await prisma.device.update({
      where: { id: device.id },
      data: {
        lastSeen: new Date(),
        totalSmsProcessed: { increment: 1 }
      }
    });

    // 6️⃣ Matched payment (poro te implement korba)
    const matchedPaymentId: string | null = null;

    return NextResponse.json({
      status: true,
      sms_log_id: smsLog.id,
      matched_paymentID: matchedPaymentId,
      message: matchedPaymentId
        ? 'SMS processed and payment updated.'
        : 'SMS processed successfully'
    });
  } catch (err) {
    if (process.env.NODE_ENV !== 'production') {
      console.error('SMS ingest error:', err);
    }
    return NextResponse.json(
      { status: false, message: 'Server error' },
      { status: 500 }
    );
  }
}
