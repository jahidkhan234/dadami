import { verifyRequest } from '@/lib/turbosports/middleware';
import {
  ERROR_CODES,
  type BetRequest,
  type BetResponse
} from '@/lib/turbosports/types';
import { NextResponse, type NextRequest } from 'next/server';

import { prisma } from '@/lib/db';
import { applyTurnoverProgress, revertTurnoverProgress } from '@/lib/turnover';
import { generateTransactionId } from '@/lib/utils';
import { Transaction, TransactionType } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export async function POST(request: NextRequest) {
  return handleBetRequest(request, 'POST');
}

export async function PUT(request: NextRequest) {
  return handleBetRequest(request, 'PUT');
}

async function handleBetRequest(request: NextRequest, method: 'POST' | 'PUT') {
  try {
    // Verify signature
    const { isValid, rawBody, error } = await verifyRequest(request);
    if (!isValid || error) {
      return error;
    }

    // Parse request body
    const body: BetRequest = JSON.parse(rawBody);
    const { type, transactionId, amount, currency, token: userId } = body;
    console.log('[Turbosports] Bet request:----->>>>>>', { body });
    // Route to appropriate handler based on type and method
    if (method === 'POST' && type === 1) {
      // Place bet
      return await placeBet(body);
    } else if (method === 'PUT' && type === 2) {
      // Settle bet
      return await settleBet(body);
    } else if (method === 'PUT' && type === 1) {
      // Unsettle bet
      return await unsettleBet(body);
    } else if (method === 'PUT' && type === 3) {
      // Rollback bet
      return await rollbackBet(body);
    } else if (method === 'PUT' && type === 5) {
      // Bet data update (informational only)
      return await updateBetData(body);
    } else {
      return NextResponse.json(
        { code: ERROR_CODES.SYSTEM_ERROR, message: 'Invalid request type' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('[Turbosports] Bet request error:', error);
    return NextResponse.json(
      { code: ERROR_CODES.SYSTEM_ERROR, message: 'Internal server error' },
      { status: 400 }
    );
  }
}

async function placeBet(body: BetRequest): Promise<NextResponse> {
  const {
    transactionId,
    token: userId,
    amount,
    currency,
    requestId,
    coefficient,
    gameType,
    metadata
  } = body;

  try {
    // Idempotency on requestId
    const existingByRequest = await prisma.transaction.findUnique({
      where: { idempotencyKey: requestId }
    });
    if (existingByRequest) {
      return NextResponse.json({
        transactionId,
        transactionTime: existingByRequest.createdAt.toISOString()
      });
    }

    // Duplicate bet check on transactionId (C1806 expects 400)
    const existingByTxnId = await prisma.transaction.findUnique({
      where: { providerTxnId: transactionId }
    });

    if (existingByTxnId) {
      return NextResponse.json(
        { code: ERROR_CODES.SYSTEM_ERROR, message: 'Bet already exists' },
        { status: 400 }
      );
    }

    // Get user wallet
    const wallet = await prisma.wallet.findUnique({
      where: { userId },
      select: { balance: true, status: true }
    });

    if (!wallet) {
      return NextResponse.json(
        { code: ERROR_CODES.USER_BLOCKED, message: 'Invalid token' },
        { status: 400 }
      );
    }

    if (wallet.status !== 'ACTIVE') {
      return NextResponse.json(
        { code: ERROR_CODES.USER_BLOCKED, message: 'Wallet is not active' },
        { status: 400 }
      );
    }

    // Check sufficient balance
    if (wallet.balance.lt(amount)) {
      return NextResponse.json(
        { code: ERROR_CODES.INSUFFICIENT_FUNDS, message: 'Not enough money' },
        { status: 400 }
      );
    }

    // Create transaction and update wallet in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Deduct balance
      const updatedWallet = await tx.wallet.update({
        where: { userId },
        data: {
          balance: { decrement: amount },
          lastActivity: new Date()
        }
      });

      // Create transaction record
      const transaction = await tx.transaction.create({
        data: {
          userId,
          type: 'BET',
          status: 'SUCCESS',
          currency: currency as any,
          channel: 'SYSTEM',
          amount: new Decimal(amount),
          providerTxnId: transactionId,
          idempotencyKey: requestId,
          description: `Sportsbook bet - ${gameType}`,
          metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : null,
          processedAt: new Date(),
          walletId: updatedWallet.id
        }
      });

      // Apply turnover progress with metadata for sports live bet tracking
      // Only live sports bets (stage=2) on distinct matches count
      await applyTurnoverProgress({
        tx,
        userId,
        wagerAmount: new Decimal(amount),
        transactionId: transaction.id,
        sourceReference: transactionId,
        metadata // Pass bet metadata for live event tracking
      });

      return transaction;
    });

    const response: BetResponse = {
      transactionId,
      transactionTime: result.createdAt.toISOString()
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[Turbosports] Place bet error:', error);
    return NextResponse.json(
      { code: ERROR_CODES.SYSTEM_ERROR, message: 'Failed to place bet' },
      { status: 400 }
    );
  }
}

async function settleBet(body: BetRequest): Promise<NextResponse> {
  const {
    transactionId,
    token: userId,
    amount,
    resultType = 'lost',
    currency,
    requestId
  } = body;

  try {
    // Idempotency on requestId
    const existingByRequest = await prisma.transaction.findUnique({
      where: { idempotencyKey: requestId }
    });
    if (existingByRequest) {
      return NextResponse.json({
        transactionId,
        transactionTime: existingByRequest.createdAt.toISOString()
      });
    }

    // Find the original bet transaction
    const originalBet = await prisma.transaction.findUnique({
      where: { providerTxnId: transactionId }
    });

    if (!originalBet || originalBet.type !== 'BET') {
      return NextResponse.json(
        { code: ERROR_CODES.SYSTEM_ERROR, message: 'Original bet not found' },
        { status: 400 }
      );
    }

    // Find previous settlement (latest)
    const previousSettlement = await prisma.transaction.findFirst({
      where: {
        parentTransactionId: originalBet.id,
        type: { in: ['WIN', 'REFUND'] },
        status: 'SUCCESS'
      },
      orderBy: { createdAt: 'desc' }
    });

    const rollbackAfterSettlement =
      previousSettlement &&
      (await prisma.transaction.findFirst({
        where: {
          parentTransactionId: originalBet.id,
          type: TransactionType.ROLLBACK,
          createdAt: { gt: previousSettlement.createdAt }
        },
        orderBy: { createdAt: 'desc' }
      }));

    const result = (await prisma.$transaction(async (tx) => {
      // Revert previous settlement if any
      const shouldRevertPrevious =
        previousSettlement && !rollbackAfterSettlement;

      if (
        shouldRevertPrevious &&
        previousSettlement &&
        previousSettlement.amount.gt(0)
      ) {
        await tx.wallet.update({
          where: { userId },
          data: { balance: { decrement: previousSettlement.amount } }
        });

        await tx.transaction.update({
          where: { id: previousSettlement.id },
          data: { status: 'REVERSED' }
        });
      }

      let payout = new Decimal(0);
      let txnType: TransactionType = TransactionType.REFUND;

      switch (resultType) {
        case 'won':
          payout = new Decimal(amount);
          txnType = TransactionType.WIN;
          break;
        case 'lost':
          payout = new Decimal(0);
          txnType = TransactionType.REFUND; // record as zero refund/loss marker
          break;
        case 'refund':
          payout = new Decimal(amount);
          txnType = TransactionType.REFUND;
          break;
        case 'cashout':
          payout = new Decimal(amount);
          txnType = TransactionType.REFUND;
          break;
        default:
          return NextResponse.json(
            {
              code: ERROR_CODES.SYSTEM_ERROR,
              message: 'Unsupported resultType'
            },
            { status: 400 }
          );
      }

      if (payout.gt(0)) {
        await tx.wallet.update({
          where: { userId },
          data: {
            balance: { increment: payout },
            lastActivity: new Date()
          }
        });
      }

      const transaction = await tx.transaction.create({
        data: {
          userId,
          type: txnType,
          status: 'SUCCESS',
          currency: currency as any,
          channel: 'SYSTEM',
          amount: payout,
          trxId: generateTransactionId(txnType),
          providerTxnId: `${transactionId}-${requestId}`,
          idempotencyKey: requestId,
          description: `Sportsbook ${resultType} - Settlement`,
          parentTransactionId: originalBet.id,
          metadata: {
            provider: 'Turbosports',
            resultType,
            originalBetId: originalBet.id,
            originalBetAmount: originalBet.amount,
            originalBetCurrency: originalBet.currency
          },
          processedAt: new Date()
        }
      });

      if (resultType === 'refund') {
        await revertTurnoverProgress({
          tx,
          betTransactionId: originalBet.id
        });
      }

      return transaction;
    })) as Transaction;

    const response: BetResponse = {
      transactionId,
      transactionTime: result.processedAt?.toISOString() ?? ''
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[Turbosports] Settle bet error:', error);
    return NextResponse.json(
      { code: ERROR_CODES.SYSTEM_ERROR, message: 'Failed to settle bet' },
      { status: 400 }
    );
  }
}

async function unsettleBet(body: BetRequest): Promise<NextResponse> {
  const { transactionId, token: userId, requestId } = body;

  try {
    // Idempotency on requestId
    const existingByRequest = await prisma.transaction.findUnique({
      where: { idempotencyKey: requestId }
    });
    if (existingByRequest) {
      return NextResponse.json({
        transactionId,
        transactionTime: existingByRequest.createdAt.toISOString()
      });
    }

    // Find the original bet
    const originalBet = await prisma.transaction.findUnique({
      where: { providerTxnId: transactionId }
    });

    if (!originalBet || originalBet.type !== 'BET') {
      return NextResponse.json(
        { code: ERROR_CODES.SYSTEM_ERROR, message: 'Original bet not found' },
        { status: 400 }
      );
    }

    // Find the settlement to revert
    const settlement = await prisma.transaction.findFirst({
      where: {
        parentTransactionId: originalBet.id,
        type: { in: ['WIN', 'REFUND'] }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!settlement) {
      return NextResponse.json(
        { code: ERROR_CODES.SYSTEM_ERROR, message: 'Settlement not found' },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      if (settlement.amount.gt(0)) {
        await tx.wallet.update({
          where: { userId },
          data: {
            balance: { decrement: settlement.amount },
            lastActivity: new Date()
          }
        });
      }

      await tx.transaction.update({
        where: { id: settlement.id },
        data: { status: 'REVERSED' }
      });

      const transaction = await tx.transaction.create({
        data: {
          userId,
          type: 'ROLLBACK',
          status: 'SUCCESS',
          currency: settlement.currency,
          channel: 'SYSTEM',
          amount: settlement.amount,
          providerTxnId: `${transactionId}-${requestId}`,
          idempotencyKey: requestId,
          description: 'Sportsbook unsettle - Reverting settlement',
          parentTransactionId: originalBet.id,
          processedAt: new Date()
        }
      });

      return transaction;
    });

    const response: BetResponse = {
      transactionId,
      transactionTime: result.createdAt.toISOString()
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[Turbosports] Unsettle bet error:', error);
    return NextResponse.json(
      { code: ERROR_CODES.SYSTEM_ERROR, message: 'Failed to unsettle bet' },
      { status: 400 }
    );
  }
}

async function rollbackBet(body: BetRequest): Promise<NextResponse> {
  const { transactionId, token: userId, errorCode, requestId } = body;

  try {
    // Idempotency on requestId
    const existingByRequest = await prisma.transaction.findUnique({
      where: { idempotencyKey: requestId }
    });
    if (existingByRequest) {
      return NextResponse.json({
        transactionId,
        transactionTime: existingByRequest.createdAt.toISOString()
      });
    }

    // Find the original bet
    const originalBet = await prisma.transaction.findUnique({
      where: { providerTxnId: transactionId }
    });

    if (!originalBet || originalBet.type !== 'BET') {
      return NextResponse.json({
        transactionId,
        transactionTime: new Date().toISOString()
      });
    }

    const existingRollback = await prisma.transaction.findFirst({
      where: {
        parentTransactionId: originalBet.id,
        type: TransactionType.ROLLBACK
      },
      orderBy: { createdAt: 'desc' }
    });

    if (existingRollback) {
      return NextResponse.json({
        transactionId,
        transactionTime: existingRollback.createdAt.toISOString()
      });
    }

    const result = await prisma.$transaction(async (tx) => {
      await tx.wallet.update({
        where: { userId },
        data: {
          balance: { increment: originalBet.amount },
          lastActivity: new Date()
        }
      });

      await tx.transaction.update({
        where: { id: originalBet.id },
        data: { status: 'CANCELLED' }
      });

      const transaction = await tx.transaction.create({
        data: {
          userId,
          type: 'ROLLBACK',
          status: 'SUCCESS',
          currency: originalBet.currency,
          channel: 'SYSTEM',
          amount: originalBet.amount,
          providerTxnId: `${transactionId}-${requestId}`,
          idempotencyKey: requestId,
          description: `Sportsbook rollback - Error code: ${errorCode}`,
          parentTransactionId: originalBet.id,
          processedAt: new Date()
        }
      });

      await revertTurnoverProgress({
        tx,
        betTransactionId: originalBet.id
      });

      return transaction;
    });

    const response: BetResponse = {
      transactionId,
      transactionTime: result.createdAt.toISOString()
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[Turbosports] Rollback bet error:', error);
    return NextResponse.json(
      { code: ERROR_CODES.SYSTEM_ERROR, message: 'Failed to rollback bet' },
      { status: 400 }
    );
  }
}

async function updateBetData(body: BetRequest): Promise<NextResponse> {
  const { transactionId, token: userId, coefficient, metadata } = body;

  try {
    // Find the original bet
    const originalBet = await prisma.transaction.findUnique({
      where: { providerTxnId: transactionId }
    });

    if (!originalBet) {
      // Bet not found, return success (this is informational only)
      return NextResponse.json({
        transactionId,
        transactionTime: new Date().toISOString()
      });
    }

    // Update bet metadata (no balance changes)
    await prisma.transaction.update({
      where: { id: originalBet.id },
      data: {
        metadata: metadata
          ? JSON.parse(JSON.stringify(metadata))
          : originalBet.metadata,
        description: `${originalBet.description} - Updated coefficient: ${coefficient}`
      }
    });

    const response: BetResponse = {
      transactionId,
      transactionTime: new Date().toISOString()
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[Turbosports] Update bet data error:', error);
    // Even if update fails, return success since this is informational only
    return NextResponse.json({
      transactionId,
      transactionTime: new Date().toISOString()
    });
  }
}
