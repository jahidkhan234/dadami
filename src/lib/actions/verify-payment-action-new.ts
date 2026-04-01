'use server';

import {
  decodePaymentData,
  encodePaymentData
} from '@/app/(web)/deposit/_components/lib/utils';
import { ensureTurnoverRequirementForDeposit } from '@/lib/turnover';
import {
  Channel,
  Currency,
  MobileBankingType,
  Prisma,
  SmsLogStatus,
  TransactionStatus,
  TransactionType
} from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';
import { auth } from 'auth';
import crypto from 'crypto';
import { prisma } from '../db';
import { generateTransactionId } from '../utils';

const MAX_VERIFICATION_ATTEMPTS = 6;

type TransactionMetadata = Record<string, any>;

function cloneTransactionMetadata(
  metadata: Prisma.JsonValue | null
): TransactionMetadata {
  if (!metadata || typeof metadata !== 'object') {
    return {};
  }

  return JSON.parse(JSON.stringify(metadata));
}

interface FailedAttemptOptions {
  transactionId: string;
  metadata: TransactionMetadata;
  attempts: number;
  reason: string;
  normalizedTrx: string;
}

async function recordFailedAttempt({
  transactionId,
  metadata,
  attempts,
  reason,
  normalizedTrx
}: FailedAttemptOptions) {
  const newAttempts = attempts + 1;
  const remainingAttempts = Math.max(
    0,
    MAX_VERIFICATION_ATTEMPTS - newAttempts
  );
  const nowIso = new Date().toISOString();

  const updatedMetadata: TransactionMetadata = {
    ...metadata,
    verificationAttempts: newAttempts,
    lastAttemptAt: nowIso,
    lastAttemptTrx: normalizedTrx,
    lastFailureReason: reason
  };

  let shouldCancel = false;
  const updateData: Prisma.TransactionUpdateInput = {
    metadata: updatedMetadata
  };

  if (newAttempts >= MAX_VERIFICATION_ATTEMPTS) {
    shouldCancel = true;
    updateData.status = TransactionStatus.CANCELLED;
    updateData.failureReason = reason;
    updateData.description =
      'Transaction cancelled after exceeding verification attempts';
  }

  const recordFailedAttempt = await prisma.transaction.update({
    where: { id: transactionId },
    data: updateData
  });
  console.log('recordFailedAttempt------>', recordFailedAttempt);

  if (shouldCancel) {
    await prisma.transactionToken.updateMany({
      where: { transactionId, isUsed: false },
      data: { isUsed: true }
    });
  }

  return { remainingAttempts, shouldCancel };
}

export async function getAccountNumber(
  provider: Channel,
  mobileBankingType: MobileBankingType,
  amount: number
): Promise<string> {
  // STEP 1: Pull settings
  const settings = await prisma.mobileBankingTypeSetting.findUnique({
    where: {
      provider_mobileBankingType: { provider, mobileBankingType }
    }
  });

  if (!settings?.isEnabled) {
    console.log('Payment type disabled by admin settings');
    return '';
  }

  // STEP 2: Max deposit limit check
  if (
    settings.maxDepositAmount &&
    amount > settings.maxDepositAmount.toNumber()
  ) {
    console.log('Amount exceeds admin maxDepositAmount');
    return '';
  }

  // STEP 3: Fetch all eligible accounts
  const accounts = await prisma.agentPayoutAccount.findMany({
    where: {
      provider,
      mobileBankingType,
      isActive: true,
      isVerified: true,
      // approvalStatus: PayoutAccountApprovalStatus.APPROVED,
      agent: {
        isActive: true
      }
    },
    include: {
      agent: {
        include: {
          agentWallet: true
        }
      },
      device: true
    }
  });

  if (!accounts.length) {
    console.log('No matching accounts found');
    return '';
  }

  const eligible: typeof accounts = [];

  for (const acc of accounts) {
    const wallet = acc.agent.agentWallet;
    if (!wallet) continue;

    // Wallet balance check
    if (wallet.principalBalance.toNumber() < amount) continue;

    // Personal type daily limit: now from settings
    if (mobileBankingType === MobileBankingType.PERSONAL) {
      const limit = settings.maxDepositAmount
        ? settings.maxDepositAmount.toNumber()
        : Infinity; // unlimited mode

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const todayPaid = await prisma.transaction.aggregate({
        where: {
          agentId: acc.agentId,
          type: TransactionType.AGENT_PAYOUT,
          status: TransactionStatus.SUCCESS,
          metadata: {
            path: ['accountNumber'],
            equals: acc.accountNumber
          },
          createdAt: { gte: today }
        },
        _sum: { amount: true }
      });

      const usedToday = todayPaid._sum.amount?.toNumber() ?? 0;

      if (usedToday + amount > limit) continue;
    }

    eligible.push(acc);
  }

  if (!eligible.length) {
    console.log('All accounts failed limit/balance checks');
    return '';
  }

  // Online device priority
  // const online = eligible.filter(
  //   (acc) => acc.device && acc.device.isActive && acc.device.isOnline
  // );

  // const selected =
  //   online.length > 0
  //     ? online[Math.floor(Math.random() * online.length)]
  //     : eligible[Math.floor(Math.random() * eligible.length)];

  const selected = eligible[Math.floor(Math.random() * eligible.length)];

  // Update usage logs
  await prisma.agentPayoutAccount.update({
    where: { id: selected.id },
    data: {
      totalPayouts: { increment: 1 },
      lastUsedAt: new Date()
    }
  });

  return selected.accountNumber;
}

export async function createDepositTransaction(data: {
  amount: number;
  provider: Channel;
  mobileBankingType: MobileBankingType;
}): Promise<{
  success: boolean;
  transactionId?: string;
  error?: string;
  accountNumber?: string;
}> {
  try {
    const session = await auth();
    if (!session?.user) {
      return { success: false, error: 'Please login to continue' };
    }

    const user = session.user;
    if (!user) {
      return { success: false, error: 'Please login to continue' };
    }

    const wallet = await prisma.wallet.findFirst({
      where: { userId: user.id }
    });

    if (!wallet) {
      return { success: false, error: 'আপনার ওয়ালেট খুঁজে পাওয়া যায়নি।' };
    }
    // check if the transaction is already exists 10 minutes ago
    // Check if there is any pending transaction (of any type) in the last 10 minutes
    const pendingRecentTransaction = await prisma.transaction.findFirst({
      where: {
        userId: user.id,
        status: {
          in: [TransactionStatus.PENDING, TransactionStatus.CANCELLED]
        },
        createdAt: { gt: new Date(Date.now() - 10 * 60 * 1000) }
      }
    });
    if (pendingRecentTransaction) {
      console.log(
        'Pending transaction found in last 10 minutes:',
        {
          gt: new Date(Date.now() - 10 * 60 * 1000)
        },
        pendingRecentTransaction
      );
      const now = Date.now();
      const createdAt = pendingRecentTransaction.createdAt.getTime();
      const msElapsed = now - createdAt;
      const msLeft = 10 * 60 * 1000 - msElapsed;
      const minLeft = Math.ceil(msLeft / (60 * 1000));
      return {
        success: false,
        error: `আপনার আগের ডিপজিট ${minLeft} মিনিট পরে চেষ্টা করুন।`
      };
    }

    // assign account number to the transaction
    const accountNumber = await getAccountNumber(
      data.provider,
      data.mobileBankingType,
      data.amount
    );
    console.log('accountNumber------>', accountNumber);
    if (!accountNumber) {
      return { success: false, error: 'No account number found' };
    }

    const trxId = generateTransactionId(TransactionType.DEPOSIT);

    const transaction = await prisma.transaction.create({
      data: {
        userId: user.id,
        walletId: wallet.id,
        amount: data.amount,
        type: TransactionType.DEPOSIT,
        status: TransactionStatus.PENDING,
        channel: data.provider,
        trxId: trxId,
        description: `Deposit initiated: ${data.amount} BDT via ${data.provider} (${data.mobileBankingType})`,
        metadata: {
          accountNumber: accountNumber
        }
      }
    });

    return {
      success: true,
      transactionId: transaction.id,
      accountNumber: accountNumber
    };
  } catch (error) {
    console.error('createDepositTransaction action error:', error);
    return { success: false, error: 'Failed to create deposit transaction' };
  }
}

export async function generatePaymentToken(data: PaymentTokenPayload) {
  const rawToken = encodePaymentData(data);
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  await prisma.transactionToken.create({
    data: {
      tokenHash,
      transactionId: data.transactionId,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    }
  });

  return rawToken;
}

export type PaymentTokenPayload = {
  transactionId: string;
  provider: string;
  mobileBankingType: string;
  amount: number;
  agentNumber: string;
};

export type TokenValidation =
  | { valid: true; data: PaymentTokenPayload; expiresAt?: Date }
  | { valid: false; error: string };

export async function validatePaymentToken(
  rawToken: string
): Promise<TokenValidation> {
  const decoded = decodePaymentData(rawToken);
  if (!decoded) return { valid: false, error: 'Invalid token format' };

  const hash = crypto.createHash('sha256').update(rawToken).digest('hex');

  const tokenEntry = await prisma.transactionToken.findUnique({
    where: { tokenHash: hash }
  });

  if (!tokenEntry) return { valid: false, error: 'Token not found' };
  if (tokenEntry.isUsed) return { valid: false, error: 'Token already used' };
  if (tokenEntry.expiresAt < new Date())
    return { valid: false, error: 'Token expired' };

  return { valid: true, data: decoded, expiresAt: tokenEntry.expiresAt };
}

export async function consumePaymentToken(rawToken: string) {
  const hash = crypto.createHash('sha256').update(rawToken).digest('hex');

  await prisma.transactionToken.update({
    where: { tokenHash: hash },
    data: { isUsed: true }
  });
}

export async function cancelPayment({
  token,
  transactionId
}: {
  token: string;
  transactionId: string;
}) {
  const valid = await validatePaymentToken(token);
  if (!valid.valid) return;

  await prisma.transaction.update({
    where: { id: transactionId },
    data: { status: 'CANCELLED' }
  });

  await consumePaymentToken(token);

  return { success: true };
}

export async function verifyTransaction(data: {
  transactionId: string;
  trxId: string;
  senderPhone: string;
  currentAttempt?: number;
  provider: Channel;
  mobileBankingType: MobileBankingType;
  agentNumber: string;
}): Promise<{
  success: boolean;
  message: string;
  remainingAttempts?: number;
  shouldCancel?: boolean;
  details?: {
    payerPhone?: string | null;
    trxId?: string;
    amount?: number;
  };
}> {
  const normalizedTrx = data.trxId.trim();
  console.log('verifyTransaction--->', data);
  try {
    const transaction = await prisma.transaction.findUnique({
      where: { id: data.transactionId },
      include: {
        wallet: true,
        user: {
          select: { id: true, name: true, username: true }
        }
      }
    });

    if (!transaction) {
      return {
        success: false,
        message: 'Transaction not found. Please start over.'
      };
    }

    // Verify transaction type is DEPOSIT
    if (transaction.type !== TransactionType.DEPOSIT) {
      return {
        success: false,
        message:
          'Invalid transaction type. Only deposit transactions can be verified.'
      };
    }

    if (transaction.status === TransactionStatus.SUCCESS) {
      return {
        success: true,
        message: 'Payment already verified'
      };
    }

    if (transaction.status === TransactionStatus.CANCELLED) {
      return {
        success: false,
        message: 'This transaction has been cancelled.',
        shouldCancel: true
      };
    }

    const metadata = cloneTransactionMetadata(transaction.metadata);
    const attempts = Number(metadata.verificationAttempts ?? 0);
    const remainingBeforeAttempt = Math.max(
      0,
      MAX_VERIFICATION_ATTEMPTS - attempts
    );
    const accountNumber =
      (metadata.accountNumber as string | undefined) ?? data.agentNumber;

    if (!accountNumber) {
      return {
        success: false,
        message:
          'No agent account assigned for this transaction. Contact support.'
      };
    }

    if (!transaction.walletId) {
      return {
        success: false,
        message: 'Wallet not found for this transaction. Contact support.'
      };
    }

    if (!transaction.userId) {
      return {
        success: false,
        message: 'User not found for this transaction. Contact support.'
      };
    }

    // check if the transaction is already verified
    if (attempts >= MAX_VERIFICATION_ATTEMPTS) {
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: TransactionStatus.CANCELLED,
          failureReason: 'Attempt limit reached',
          description:
            'Transaction cancelled automatically after verification attempts',
          metadata: {
            ...metadata,
            cancelReason: 'MAX_ATTEMPTS',
            lastAttemptAt: new Date().toISOString()
          }
        }
      });

      await prisma.transactionToken.updateMany({
        where: { transactionId: transaction.id, isUsed: false },
        data: { isUsed: true }
      });

      return {
        success: false,
        message: 'Maximum verification attempts exceeded.',
        shouldCancel: true
      };
    }

    // prevent duplicate trx usage across transactions
    const duplicateTrx = await prisma.transaction.findFirst({
      where: {
        providerTxnId: normalizedTrx,
        NOT: { id: transaction.id }
      }
    });

    // check if the transaction is already used in another transaction
    if (duplicateTrx) {
      const failure = await recordFailedAttempt({
        transactionId: transaction.id,
        metadata,
        attempts,
        reason: 'This TRX ID has already been used.',
        normalizedTrx
      });

      return {
        success: false,
        message: 'This TRX ID has already been used in another deposit.',
        remainingAttempts: failure.remainingAttempts,
        shouldCancel: failure.shouldCancel
      };
    }

    const agentAccount = await prisma.agentPayoutAccount.findFirst({
      where: {
        accountNumber,
        provider: data.provider,
        mobileBankingType: data.mobileBankingType,
        isActive: true,
        isVerified: true
      },
      include: {
        agent: {
          include: {
            agentWallet: true,
            user: {
              select: {
                id: true,
                name: true,
                username: true
              }
            }
          }
        }
      }
    });

    if (
      !agentAccount ||
      !agentAccount.agent ||
      !agentAccount.agent.agentWallet
    ) {
      return {
        success: false,
        message: 'No active agent found for this account. Contact support.'
      };
    }

    // Optimized SMS log query with strict provider and account matching
    const smsLog = await prisma.smsLog.findFirst({
      where: {
        detectedTrx: normalizedTrx,
        status: SmsLogStatus.PENDING,
        matchedPaymentId: null, // Not already matched to another transaction
        OR: [
          // Match by provider
          { detectedMethod: data.provider },
          // Match by payout account ID (if SMS was linked to agent account)
          {
            payoutAccountId: agentAccount.id
          },
          // OR match by receiver number
          {
            detectedReceiver: accountNumber
          },
          // OR if payoutAccountId is null but receiver matches
          {
            AND: [
              { payoutAccountId: null },
              { detectedReceiver: accountNumber }
            ]
          }
        ]
      },
      orderBy: {
        receivedAt: 'desc'
      },
      include: {
        payoutAccount: {
          select: {
            id: true,
            provider: true,
            accountNumber: true,
            mobileBankingType: true
          }
        }
      }
    });

    if (!smsLog) {
      const failure = await recordFailedAttempt({
        transactionId: transaction.id,
        metadata,
        attempts,
        reason: `No SMS matching this TRX ID was found for ${data.provider} provider.`,
        normalizedTrx
      });

      console.log('failure------>', failure);

      return {
        success: false,
        message: `No SMS matching this TRX ID was found for ${data.provider}. Please ensure you're using the correct payment method.`,
        remainingAttempts: failure.remainingAttempts,
        shouldCancel: failure.shouldCancel
      };
    }

    // Additional validation: Verify SMS log provider matches
    if (
      smsLog.detectedMethod &&
      smsLog.detectedMethod !== data.provider &&
      smsLog.payoutAccount?.mobileBankingType !== data.mobileBankingType
    ) {
      const failure = await recordFailedAttempt({
        transactionId: transaction.id,
        metadata,
        attempts,
        reason: `SMS provider (${smsLog.detectedMethod}) does not match transaction provider (${data.provider}).`,
        normalizedTrx
      });

      return {
        success: false,
        message: `Payment method mismatch. This TRX ID is for ${smsLog.detectedMethod}, but you selected ${data.provider}.`,
        remainingAttempts: failure.remainingAttempts,
        shouldCancel: failure.shouldCancel
      };
    }

    // Verify SMS log is not already matched (double-check for race condition)
    if (smsLog.matchedPaymentId && smsLog.matchedPaymentId !== transaction.id) {
      const failure = await recordFailedAttempt({
        transactionId: transaction.id,
        metadata,
        attempts,
        reason: 'This SMS has already been matched to another transaction.',
        normalizedTrx
      });

      return {
        success: false,
        message: 'This TRX ID has already been used in another deposit.',
        remainingAttempts: failure.remainingAttempts,
        shouldCancel: failure.shouldCancel
      };
    }

    // Verify payout account matches (if SMS was linked to an account)
    if (smsLog.payoutAccountId && smsLog.payoutAccountId !== agentAccount.id) {
      const failure = await recordFailedAttempt({
        transactionId: transaction.id,
        metadata,
        attempts,
        reason: 'SMS was received for a different agent account.',
        normalizedTrx
      });

      return {
        success: false,
        message:
          'This payment was sent to a different agent account. Please use the correct payment method.',
        remainingAttempts: failure.remainingAttempts,
        shouldCancel: failure.shouldCancel
      };
    }

    if (!smsLog.detectedAmount) {
      const failure = await recordFailedAttempt({
        transactionId: transaction.id,
        metadata,
        attempts,
        reason: 'SMS did not include an amount.',
        normalizedTrx
      });

      return {
        success: false,
        message: 'Unable to verify amount from SMS. Please try again.',
        remainingAttempts: failure.remainingAttempts,
        shouldCancel: failure.shouldCancel
      };
    }

    if (!smsLog.detectedAmount.equals(transaction.amount)) {
      const failure = await recordFailedAttempt({
        transactionId: transaction.id,
        metadata,
        attempts,
        reason: 'SMS amount does not match the deposit request.',
        normalizedTrx
      });

      return {
        success: false,
        message:
          'Amount mismatch. Please double-check the TRX ID and ensure the SMS matches this deposit.',
        remainingAttempts: failure.remainingAttempts,
        shouldCancel: failure.shouldCancel
      };
    }

    if (smsLog.detectedReceiver && smsLog.detectedReceiver !== accountNumber) {
      const failure = await recordFailedAttempt({
        transactionId: transaction.id,
        metadata,
        attempts,
        reason: 'SMS receiver does not match the assigned agent account.',
        normalizedTrx
      });

      return {
        success: false,
        message:
          'Receiver mismatch. Please ensure you sent money to the assigned number.',
        remainingAttempts: failure.remainingAttempts,
        shouldCancel: failure.shouldCancel
      };
    }

    const amountDecimal =
      transaction.amount instanceof Decimal
        ? transaction.amount
        : new Decimal(transaction.amount);

    const agentWallet = agentAccount.agent.agentWallet;

    // Verify currency matches
    if (transaction.currency !== agentWallet.currency) {
      return {
        success: false,
        message: `Currency mismatch. Transaction is in ${transaction.currency}, but agent wallet is in ${agentWallet.currency}.`
      };
    }

    // Check agent wallet balance (will be re-checked inside transaction for race condition)
    if (agentWallet.principalBalance.lt(amountDecimal)) {
      return {
        success: false,
        message:
          'Agent wallet does not have enough balance to settle this deposit. Please contact support.'
      };
    }

    const mobileBankingSetting =
      await prisma.mobileBankingTypeSetting.findUnique({
        where: {
          provider_mobileBankingType: {
            provider: data.provider,
            mobileBankingType: data.mobileBankingType
          }
        }
      });

    if (!mobileBankingSetting) {
      return {
        success: false,
        message: 'Mobile banking setting not found. Please contact support.'
      };
    }

    const commissionRateDecimal = (agentAccount.agent.depositBps ?? 0) / 10000;
    const commissionRateBps = agentAccount.agent.depositBps ?? 0; // Store as basis points (Int)
    const commissionDecimal = amountDecimal.mul(commissionRateDecimal);
    const netPrincipalDebit = amountDecimal.sub(commissionDecimal);
    const verifiedAt = new Date();
    const payerPhone = smsLog.detectedPayer ?? data.senderPhone;

    const updatedMetadata: TransactionMetadata = {
      ...metadata,
      accountNumber,
      verificationAttempts: attempts,
      verifiedAt: verifiedAt.toISOString(),
      verifiedTrxId: normalizedTrx,
      payerPhone,
      smsLogId: smsLog.id
    };
    const smsMetadata = cloneTransactionMetadata(smsLog.metadata ?? null);

    let settledDepositId: string | null = null;
    let settledDepositUserId: string | null = null;
    let settledDepositAmount: Decimal | null = null;
    let settledDepositCurrency: Currency | null = null;

    // Increase transaction timeout to 15 seconds to handle all operations
    await prisma.$transaction(
      async (tx) => {
        await tx.wallet.update({
          where: { id: transaction.walletId! },
          data: {
            balance: { increment: amountDecimal },
            totalDeposited: { increment: amountDecimal },
            lastActivity: verifiedAt
          }
        });

        // Re-check agent wallet balance inside transaction to prevent race condition
        const currentAgentWallet = await tx.agentWallet.findUnique({
          where: { id: agentWallet.id },
          select: { principalBalance: true, currency: true }
        });

        if (!currentAgentWallet) {
          return {
            success: false,
            message: 'Agent wallet not found. Please contact support.'
          };
        }

        if (currentAgentWallet.currency !== transaction.currency) {
          return {
            success: false,
            message:
              'Currency mismatch detected during transaction. Please contact support.'
          };
        }

        if (currentAgentWallet.principalBalance.lt(amountDecimal)) {
          return {
            success: false,
            message:
              'Agent wallet does not have enough balance. Please contact support.'
          };
        }

        await tx.agentWallet.update({
          where: { id: agentWallet.id },
          data: {
            principalBalance: { decrement: netPrincipalDebit },
            commissionBalance: { increment: commissionDecimal },
            lastActivity: verifiedAt
          }
        });

        // Update SMS log with optimistic locking to prevent race conditions
        // Only update if still PENDING and not matched to another transaction
        const updatedSmsLog = await tx.smsLog.updateMany({
          where: {
            id: smsLog.id,
            status: SmsLogStatus.PENDING,
            matchedPaymentId: null // Double-check it's not already matched
          },
          data: {
            status: SmsLogStatus.SUCCESS,
            transactionId: transaction.id,
            matchedPaymentId: transaction.id,
            processedAt: verifiedAt,
            metadata: {
              ...smsMetadata,
              verifiedAt: verifiedAt.toISOString(),
              verifier: 'AUTO_PAYMENT_FLOW',
              verifiedProvider: data.provider,
              verifiedAccountId: agentAccount.id
            }
          }
        });

        // If SMS log was already matched by another transaction, rollback
        if (updatedSmsLog.count === 0) {
          throw new Error(
            'SMS log was already matched to another transaction. Please try again.'
          );
        }

        const settledDeposit = await tx.transaction.update({
          where: { id: transaction.id },
          data: {
            status: TransactionStatus.SUCCESS,
            processedAt: verifiedAt,
            providerTxnId: normalizedTrx,
            agentId: agentAccount.agentId,
            channel: data.provider,
            description: `Deposit verified via ${data.provider}`,
            failureReason: null,
            metadata: updatedMetadata
          }
        });

        // Store values outside transaction for bonus creation
        settledDepositId = settledDeposit.id;
        settledDepositUserId = settledDeposit.userId;
        settledDepositAmount = settledDeposit.amount;
        settledDepositCurrency = settledDeposit.currency;

        await tx.transactionToken.updateMany({
          where: { transactionId: transaction.id, isUsed: false },
          data: { isUsed: true }
        });

        await tx.transaction.create({
          data: {
            type: TransactionType.AGENT_FUND_TRANSFER,
            status: TransactionStatus.SUCCESS,
            agentId: agentAccount.agentId,
            amount: amountDecimal,
            netAmount: netPrincipalDebit,
            fee: commissionDecimal,
            currency: transaction.currency,
            channel: data.provider,
            parentTransactionId: transaction.id,
            trxId: generateTransactionId(TransactionType.AGENT_FUND_TRANSFER),
            referenceId: normalizedTrx,
            commissionRate: commissionRateBps, // Store as basis points (Int)
            commissionAmount: commissionDecimal,
            description: `Auto deposit settlement for ${transaction.user?.username || transaction.userId}`,
            processedAt: verifiedAt,
            metadata: {
              smsLogId: smsLog.id,
              payerPhone
            }
          }
        });

        if (
          mobileBankingSetting?.bonusPercent &&
          mobileBankingSetting.bonusPercent > 0
        ) {
          // Ensure settledDepositAmount is a Decimal instance
          const depositAmount = settledDepositAmount ?? new Decimal(0);
          const bonusPercent = mobileBankingSetting.bonusPercent;

          // Correct % math: deposit * bonusPercent / 100
          const bonusAmount = depositAmount
            .mul(new Decimal(bonusPercent))
            .div(new Decimal(100));
          await tx.transaction.create({
            data: {
              userId: settledDepositUserId,
              type: TransactionType.BONUS,
              status: TransactionStatus.SUCCESS,
              amount: bonusAmount,
              netAmount: bonusAmount,
              currency: transaction.currency,
              channel: Channel.SYSTEM,
              parentTransactionId: transaction.id,
              trxId: generateTransactionId(TransactionType.BONUS),
              referenceId: normalizedTrx,
              description: `Bonus earned for deposit ${settledDeposit.id}`,
              processedAt: verifiedAt,
              metadata: updatedMetadata
            }
          });
          await tx.wallet.update({
            where: { id: transaction.walletId! },
            data: {
              balance: { increment: bonusAmount },
              lastActivity: verifiedAt
            }
          });
        }

        await ensureTurnoverRequirementForDeposit({
          tx,
          deposit: {
            id: settledDeposit.id,
            userId: settledDeposit.userId,
            amount: settledDeposit.amount, // TODO: need to check if this is correct
            currency: settledDeposit.currency
          }
        });

        if (!commissionDecimal.isZero()) {
          await tx.transaction.create({
            data: {
              type: TransactionType.AGENT_COMMISSION,
              status: TransactionStatus.SUCCESS,
              agentId: agentAccount.agentId,
              amount: commissionDecimal,
              netAmount: commissionDecimal,
              currency: transaction.currency,
              channel: Channel.SYSTEM,
              parentTransactionId: transaction.id,
              trxId: generateTransactionId(TransactionType.AGENT_COMMISSION),
              referenceId: normalizedTrx,
              description: `Commission earned for deposit ${transaction.id}`,
              processedAt: verifiedAt,
              metadata: {
                smsLogId: smsLog.id,
                payerPhone
              }
            }
          });
        }
      },
      {
        maxWait: 15000, // Maximum time to wait for a transaction slot
        timeout: 15000 // Maximum time the transaction can run
      }
    );

    // Trigger first deposit bonus if this is the user's first deposit (outside transaction)
    if (
      settledDepositUserId &&
      settledDepositAmount &&
      settledDepositCurrency &&
      settledDepositId
    ) {
      try {
        const { maybeCreateFirstDepositBonusForDeposit } = await import(
          './bonus.actions'
        );
        await maybeCreateFirstDepositBonusForDeposit({
          userId: settledDepositUserId,
          amount: settledDepositAmount,
          currency: settledDepositCurrency,
          depositTransactionId: settledDepositId
        });
      } catch (error) {
        // Log but don't fail the transaction if bonus creation fails
        console.error('Failed to create first deposit bonus:', error);
      }
    }

    return {
      success: true,
      message: 'Payment verified successfully.',
      remainingAttempts: remainingBeforeAttempt,
      details: {
        payerPhone,
        trxId: normalizedTrx,
        amount: amountDecimal.toNumber()
      }
    };
  } catch (error) {
    console.error('verifyTransaction error:', error);
    return {
      success: false,
      message: 'Verification failed. Please try again.'
    };
  }
}
