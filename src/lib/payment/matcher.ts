import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { subMinutes } from 'date-fns';
import { prisma } from '../prisma';

interface MatchArgs {
  method?: PaymentMethod | null;
  amount?: number | null;
  payTo?: string | null;
  trx?: string | null;
  receivedAt: Date;
}

async function triggerCallback(paymentId: string) {
  try {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        merchant: {
          select: {
            callbackUrl: true
          }
        }
      }
    });

    if (!payment || payment.status !== PaymentStatus.SUCCESS) return;

    // Use payment-specific success URL first, then merchant callback URL
    const callbackUrl = payment.returnSuccess || payment.merchant.callbackUrl;

    if (!callbackUrl) return;

    // If it's a relative URL, make it absolute
    const absoluteUrl = callbackUrl.startsWith('http')
      ? callbackUrl
      : `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}${callbackUrl}`;

    // Trigger callback asynchronously
    fetch(absoluteUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        paymentID: payment.id,
        customer_order_id: payment.customerOrderId,
        status: 'SUCCESS',
        amount: payment.amount.toString(),
        method: payment.method,
        trx_id: payment.trxId,
        payer_number: payment.payerNumber,
        paid_at: payment.updatedAt,
        metadata: payment.metadata
      })
    }).catch((err) => {
      console.error('Callback error:', err);
      // Don't throw - callback failures shouldn't affect payment status
    });
  } catch (error) {
    console.error('Callback trigger error:', error);
  }
}

export async function matchSmsToPayment(args: MatchArgs) {
  const { method, amount, payTo, trx, receivedAt } = args;
  const since = subMinutes(receivedAt, 40); // last 40 min window

  const payments = await prisma.payment.findMany({
    where: {
      status: PaymentStatus.PENDING,
      createdAt: { gte: since },
      ...(method && { method }),
      ...(payTo && { payToNumber: payTo })
    },
    orderBy: { createdAt: 'desc' },
    take: 20
  });

  if (!payments.length) return null;

  let candidates = payments;

  if (amount) {
    candidates = candidates.filter(
      (p) => Number(p.amount.toString()) === Number(amount.toFixed(2))
    );
  }

  if (!candidates.length) return null;

  let best = candidates[0];

  if (trx) {
    const trxMatch = candidates.find((p) => p.trxId === trx);
    if (trxMatch) best = trxMatch;
  }

  const updated = await prisma.payment.update({
    where: { id: best.id },
    data: {
      status: PaymentStatus.SUCCESS,
      updatedAt: new Date()
    }
  });

  // Trigger callback asynchronously
  triggerCallback(updated.id).catch(console.error);

  return updated;
}
