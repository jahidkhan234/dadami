// lib/slotegrator/callback-handlers.ts

import { revertTurnoverProgress } from '@/lib/turnover';
import { TransactionStatus, TransactionType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { prisma } from '../db';
import type { CallbackError, CallbackRequest, CallbackResponse } from './types';

// Helper: ইউজার এবং ওয়ালেট ফেচ করার জন্য
async function getUserWallet(playerId: string) {
  return await prisma.user.findUnique({
    where: { id: playerId },
    include: { wallet: true }
  });
}

// ----------------------------------------------------------------------
// 1. BALANCE (Handles "User not found" gracefully)
// ----------------------------------------------------------------------
export async function handleBalance(
  params: CallbackRequest
): Promise<CallbackResponse | CallbackError> {
  const user = await getUserWallet(params.player_id);
  // User না থাকলে প্রত্যাশিত এরর কোড রিটার্ন
  if (!user || !user.wallet) {
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'User not found'
    };
  }
  return { balance: Number(user.wallet.balance) };
}

// ----------------------------------------------------------------------
// 2. BET
// ----------------------------------------------------------------------
export async function handleBet(
  params: CallbackRequest
): Promise<CallbackResponse | CallbackError> {
  const { player_id, transaction_id, amount, currency } = params;

  if (!transaction_id || amount === undefined)
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'Missing fields'
    };

  const user = await getUserWallet(player_id);
  if (!user || !user.wallet)
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'User not found'
    };

  const existingTx = await prisma.transaction.findUnique({
    where: { aggregatorTxId: transaction_id }
  });
  if (existingTx)
    return {
      balance: Number(existingTx.balanceAfter),
      transaction_id: existingTx.id
    };

  const betAmount = new Decimal(amount);
  if (betAmount.isZero())
    return {
      balance: Number(user.wallet.balance),
      transaction_id: `zero_${transaction_id}`
    };

  // Check for active casino bonus with max bet restriction
  const activeCasinoBonus = await prisma.bonus.findFirst({
    where: {
      userId: player_id,
      category: 'CASINO',
      status: 'APPROVED',
      requiresTurnover: true,
      wageringDeadline: { gte: new Date() }
    },
    select: { maxBetAmount: true }
  });

  // If user has active casino bonus, enforce max bet restriction
  if (activeCasinoBonus?.maxBetAmount) {
    const maxBet = new Decimal(activeCasinoBonus.maxBetAmount);
    if (betAmount.greaterThan(maxBet)) {
      return {
        error_code: 'BET_LIMIT_EXCEEDED',
        error_description: `Maximum bet is ${maxBet.toNumber()} BDT while casino bonus is active`
      };
    }
  }

  // Insufficient Funds Check (handles 3209.5 bet correctly)
  if (user.wallet.balance.lessThan(betAmount))
    return {
      error_code: 'INSUFFICIENT_FUNDS',
      error_description: 'Not enough money'
    };

  try {
    const result = await prisma.$transaction(async (tx) => {
      const updatedWallet = await tx.wallet.update({
        where: { userId: user.id },
        data: { balance: { decrement: betAmount }, lastActivity: new Date() }
      });

      const transaction = await tx.transaction.create({
        data: {
          userId: user.id,
          walletId: user.wallet!.id,
          type:
            params.type === 'tip' ? TransactionType.TIP : TransactionType.BET,
          status: TransactionStatus.SUCCESS,
          currency: currency || 'EUR',
          amount: betAmount,
          aggregatorTxId: transaction_id,
          gameUuid: params.game_uuid,
          roundId: params.round_id,
          balanceBefore: user.wallet!.balance,
          balanceAfter: updatedWallet.balance,
          metadata: { action: 'bet', freespin_id: params.freespin_id }
        }
      });
      // NOTE: Casino/slot bets do NOT count towards turnover
      // Only sports live bets on distinct matches count
      return { balance: updatedWallet.balance, txId: transaction.id };
    });
    return { balance: Number(result.balance), transaction_id: result.txId };
  } catch (e) {
    return { error_code: 'INTERNAL_ERROR', error_description: 'Bet failed' };
  }
}

// ----------------------------------------------------------------------
// 3. WIN
// ----------------------------------------------------------------------
export async function handleWin(
  params: CallbackRequest
): Promise<CallbackResponse | CallbackError> {
  const { player_id, transaction_id, amount } = params;

  if (!transaction_id || amount === undefined)
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'Missing fields'
    };

  const user = await getUserWallet(player_id);
  if (!user || !user.wallet)
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'User not found'
    };

  const existingTx = await prisma.transaction.findUnique({
    where: { aggregatorTxId: transaction_id }
  });
  if (existingTx)
    return {
      balance: Number(existingTx.balanceAfter),
      transaction_id: existingTx.id
    };

  const winAmount = new Decimal(amount);
  if (winAmount.isZero())
    return {
      balance: Number(user.wallet.balance),
      transaction_id: `zero_${transaction_id}`
    };

  try {
    const result = await prisma.$transaction(async (tx) => {
      const updatedWallet = await tx.wallet.update({
        where: { userId: user.id },
        data: { balance: { increment: winAmount }, lastActivity: new Date() }
      });

      const transaction = await tx.transaction.create({
        data: {
          userId: user.id,
          walletId: user.wallet!.id,
          type: TransactionType.WIN,
          status: TransactionStatus.SUCCESS,
          currency: params.currency || 'EUR',
          amount: winAmount,
          aggregatorTxId: transaction_id,
          gameUuid: params.game_uuid,
          roundId: params.round_id,
          balanceBefore: user.wallet!.balance,
          balanceAfter: updatedWallet.balance,
          metadata: { action: 'win' }
        }
      });
      return { balance: updatedWallet.balance, txId: transaction.id };
    });
    return { balance: Number(result.balance), transaction_id: result.txId };
  } catch (e) {
    return { error_code: 'INTERNAL_ERROR', error_description: 'Win failed' };
  }
}

// ----------------------------------------------------------------------
// 4. REFUND (FIXED: Status Check for Failed Bets)
// ----------------------------------------------------------------------
export async function handleRefund(
  params: CallbackRequest
): Promise<CallbackResponse | CallbackError> {
  const { player_id, transaction_id, amount, bet_transaction_id } = params;

  if (!transaction_id || amount === undefined || !bet_transaction_id)
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'Missing fields'
    };

  const userCheck = await prisma.user.findUnique({ where: { id: player_id } });
  if (!userCheck)
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'User not found'
    };

  const existingTx = await prisma.transaction.findUnique({
    where: { aggregatorTxId: transaction_id }
  });
  if (existingTx)
    return {
      balance: Number(existingTx.balanceAfter),
      transaction_id: existingTx.id
    };

  const refundAmount = new Decimal(amount);
  if (refundAmount.isZero()) {
    const wallet = await prisma.wallet.findUnique({
      where: { userId: player_id }
    });
    return {
      balance: Number(wallet?.balance || 0),
      transaction_id: `zero_${transaction_id}`
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const userWallet = await tx.wallet.findUniqueOrThrow({
        where: { userId: player_id }
      });

      const alreadyRefunded = await tx.transaction.findFirst({
        where: {
          type: TransactionType.REFUND,
          metadata: { path: ['refunded_tx_id'], equals: bet_transaction_id }
        }
      });
      if (alreadyRefunded)
        return { balance: userWallet.balance, txId: alreadyRefunded.id };

      const originalBet = await tx.transaction.findUnique({
        where: { aggregatorTxId: bet_transaction_id }
      });

      let currentBalance = userWallet.balance;
      let shouldRefund = false;

      // CRITICAL FIX: Only refund if the original bet was successful (SUCCESS) and is a BET/TIP.
      if (originalBet) {
        const isSuccessfulBet =
          originalBet.status === TransactionStatus.SUCCESS;
        const isBetType =
          originalBet.type === TransactionType.BET ||
          originalBet.type === TransactionType.TIP;
        if (isSuccessfulBet && isBetType) shouldRefund = true;
      }

      if (shouldRefund) {
        const updatedWallet = await tx.wallet.update({
          where: { userId: player_id },
          data: {
            balance: { increment: refundAmount },
            lastActivity: new Date()
          }
        });
        currentBalance = updatedWallet.balance;
        if (originalBet)
          await revertTurnoverProgress({
            tx,
            betTransactionId: originalBet.id
          });
      }

      // If originalBet is not found OR it was a failed bet, we record the refund with 0 amount/no change.
      const transaction = await tx.transaction.create({
        data: {
          userId: player_id,
          walletId: userWallet.id,
          type: TransactionType.REFUND,
          status: TransactionStatus.SUCCESS,
          currency: params.currency || 'EUR',
          amount: shouldRefund ? refundAmount : new Decimal(0),
          aggregatorTxId: transaction_id,
          gameUuid: params.game_uuid,
          roundId: params.round_id,
          balanceBefore: userWallet.balance,
          balanceAfter: currentBalance,
          parentTransactionId: originalBet?.id || null,
          metadata: {
            action: 'refund',
            refunded_tx_id: bet_transaction_id,
            was_refunded: shouldRefund
          }
        }
      });
      return { balance: currentBalance, txId: transaction.id };
    });
    return { balance: Number(result.balance), transaction_id: result.txId };
  } catch (e) {
    return { error_code: 'INTERNAL_ERROR', error_description: 'Refund failed' };
  }
}

// ----------------------------------------------------------------------
// 5. ROLLBACK
// ----------------------------------------------------------------------
export async function handleRollback(
  params: CallbackRequest
): Promise<CallbackResponse | CallbackError> {
  const { player_id, transaction_id, rollback_transactions } = params;

  if (!transaction_id || !rollback_transactions)
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'Missing fields'
    };

  const user = await getUserWallet(player_id);
  if (!user || !user.wallet)
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'User not found'
    };

  const existingTx = await prisma.transaction.findUnique({
    where: { aggregatorTxId: transaction_id }
  });
  if (existingTx) {
    const meta = existingTx.metadata as any;
    return {
      balance: Number(existingTx.balanceAfter),
      transaction_id: existingTx.id,
      rollback_transactions: meta?.rollback_response_ids || []
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      let currentBalance = new Decimal(user.wallet!.balance);
      const processedIds: string[] = [];

      if (Array.isArray(rollback_transactions)) {
        for (const item of rollback_transactions) {
          processedIds.push(item.transaction_id);

          const originalTx = await tx.transaction.findUnique({
            where: { aggregatorTxId: item.transaction_id }
          });

          if (originalTx && originalTx.status === TransactionStatus.SUCCESS) {
            const amount = new Decimal(item.amount);

            if (item.action === 'bet') {
              currentBalance = currentBalance.plus(amount);
              await revertTurnoverProgress({
                tx,
                betTransactionId: originalTx.id
              });
            } else if (item.action === 'win') {
              currentBalance = currentBalance.minus(amount);
            }
            await tx.transaction.update({
              where: { id: originalTx.id },
              data: { status: TransactionStatus.CANCELLED }
            });
          }
        }
      }

      const updatedWallet = await tx.wallet.update({
        where: { userId: user.id },
        data: { balance: currentBalance, lastActivity: new Date() }
      });

      const transaction = await tx.transaction.create({
        data: {
          userId: user.id,
          walletId: user.wallet!.id,
          type: TransactionType.ROLLBACK,
          status: TransactionStatus.SUCCESS,
          currency: params.currency || 'EUR',
          amount: new Decimal(0),
          aggregatorTxId: transaction_id,
          roundId: params.provider_round_id,
          balanceBefore: user.wallet!.balance,
          balanceAfter: updatedWallet.balance,
          metadata: { action: 'rollback', rollback_response_ids: processedIds }
        }
      });
      return {
        balance: updatedWallet.balance,
        txId: transaction.id,
        processedIds
      };
    });

    return {
      balance: Number(result.balance),
      transaction_id: result.txId,
      rollback_transactions: result.processedIds
    };
  } catch (e) {
    return {
      error_code: 'INTERNAL_ERROR',
      error_description: 'Rollback failed'
    };
  }
}
