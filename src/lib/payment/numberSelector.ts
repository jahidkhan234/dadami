import { PaymentMethod } from 'generated/prisma/enums';
import { prisma } from '../prisma';
import { addHours, isBefore } from 'date-fns';

export async function selectPaymentNumber(method: PaymentMethod) {
  const now = new Date();

  const candidates = await prisma.paymentNumber.findMany({
    where: {
      method,
      isActive: true
    }
  });

  const available = candidates.filter((num) => {
    if (num.usedToday < num.dailyLimit) return true;
    if (!num.lastExhaustedAt) return false;

    const unlockTime = addHours(num.lastExhaustedAt, num.cooldownHours);
    return isBefore(unlockTime, now);
  });

  if (!available.length) return null;

  const selected = available[Math.floor(Math.random() * available.length)];

  await prisma.paymentNumber.update({
    where: { id: selected.id },
    data: {
      usedToday: { increment: 1 },
      lastExhaustedAt:
        selected.usedToday + 1 >= selected.dailyLimit
          ? now
          : selected.lastExhaustedAt
    }
  });

  return selected;
}
