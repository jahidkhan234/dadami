import { prisma } from '../prisma';
import { addHours, isBefore } from 'date-fns';

/**
 * Reset usedToday counter for payment numbers whose cooldown has expired
 * This should be called daily (e.g., via cron job or scheduled task)
 */
export async function resetDailyCounters() {
  try {
    const now = new Date();

    // Find all numbers where cooldown has expired
    const numbersToReset = await prisma.paymentNumber.findMany({
      where: {
        isActive: true,
        lastExhaustedAt: {
          not: null
        }
      }
    });

    let resetCount = 0;

    for (const num of numbersToReset) {
      if (!num.lastExhaustedAt) continue;

      const unlockTime = addHours(num.lastExhaustedAt, num.cooldownHours);

      // If cooldown has expired, reset the counter
      if (isBefore(unlockTime, now)) {
        await prisma.paymentNumber.update({
          where: { id: num.id },
          data: {
            usedToday: 0,
            lastExhaustedAt: null
          }
        });
        resetCount++;
      }
    }

    return {
      success: true,
      resetCount,
      message: `Reset ${resetCount} payment number(s)`
    };
  } catch (error) {
    console.error('Daily reset error:', error);
    return {
      success: false,
      resetCount: 0,
      message: 'Failed to reset counters',
      error
    };
  }
}
