-- CreateEnum
CREATE TYPE "PartnerApplicationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "AffiliateStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "CommissionStatus" AS ENUM ('PENDING', 'PAID', 'CANCELLED');

-- CreateEnum
CREATE TYPE "CarouselButtonType" AS ENUM ('BONUS', 'PLAY_GAME', 'LINK', 'NO_ACTION');

-- CreateEnum
CREATE TYPE "CarouselPlacement" AS ENUM ('CASINO', 'OFFERS', 'HOME');

-- CreateEnum
CREATE TYPE "OfferStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AffiliateReferralStatus" AS ENUM ('PENDING', 'EARNED', 'PAID');

-- CreateEnum
CREATE TYPE "ReferralStatus" AS ENUM ('PENDING', 'REWARDED', 'CLAIMED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "BonusSystemType" AS ENUM ('GENERIC', 'FIRST_DEPOSIT', 'DAILY_LOSS');

-- CreateEnum
CREATE TYPE "BonusTargetWallet" AS ENUM ('MAIN', 'BONUS');

-- CreateEnum
CREATE TYPE "BonusType" AS ENUM ('FIRST_DEPOSIT', 'REGULAR_DEPOSIT', 'REFERRAL', 'PROMOTIONAL', 'MANUAL');

-- CreateEnum
CREATE TYPE "BonusStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CLAIMED');

-- CreateEnum
CREATE TYPE "WithdrawalChannelType" AS ENUM ('MFS_TYPE', 'BANK_TYPE', 'CRYPTO_TYPE');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('DEPOSIT', 'WITHDRAWAL', 'BET', 'WIN', 'REFUND', 'ROLLBACK', 'TIP', 'FREESPIN', 'JACKPOT', 'ADJUSTMENT', 'BONUS', 'AGENT_TOP_UP', 'AGENT_COMMISSION', 'AGENT_PAYOUT', 'AGENT_FUND_TRANSFER');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'REVERSED');

-- CreateEnum
CREATE TYPE "Channel" AS ENUM ('BKASH', 'NAGAD', 'ROCKET', 'BINANCE', 'MANUAL', 'SYSTEM', 'UPAY', 'BANK', 'OK_WALLET', 'SURE_CASH', 'CRYPTO');

-- CreateEnum
CREATE TYPE "MobileBankingType" AS ENUM ('AGENT', 'MERCHANT', 'PERSONAL');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'AGENT', 'MARKETER', 'ACCOUNTANT', 'CALL_SUPPORT', 'ADMIN', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "WalletStatus" AS ENUM ('ACTIVE', 'FROZEN', 'CLOSED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "WithdrawalStatus" AS ENUM ('PENDING', 'ASSIGNED', 'PROCESSING', 'COMPLETED', 'DISPUTED', 'RESOLVED', 'CANCELLED', 'FAILED');

-- CreateEnum
CREATE TYPE "DisputeStatus" AS ENUM ('NONE', 'PENDING', 'INVESTIGATING', 'RESOLVED', 'ESCALATED');

-- CreateEnum
CREATE TYPE "PendingStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('LOW', 'NORMAL', 'HIGH', 'URGENT');

-- CreateEnum
CREATE TYPE "TopUpStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "KycStatus" AS ENUM ('NOT_STARTED', 'PENDING', 'APPROVED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "TopUpMethod" AS ENUM ('BINANCE');

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('BDT', 'USD', 'USDT', 'BNB', 'ETH', 'BTC', 'EUR');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('BKASH', 'NAGAD', 'ROCKET', 'UPAY', 'BANK', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "SmsLogStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "PaymentProvider" AS ENUM ('BKASH', 'NAGAD', 'ROCKET', 'UPAY');

-- CreateEnum
CREATE TYPE "PayoutAccountApprovalStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "TurnoverStatus" AS ENUM ('PENDING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TurnoverLedgerType" AS ENUM ('WAGER', 'ADJUSTMENT');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "password" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "currency" "Currency" DEFAULT 'BDT',
    "profileImage" TEXT,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "phoneVerified" BOOLEAN NOT NULL DEFAULT false,
    "dateOfBirth" TIMESTAMP(3),
    "gender" TEXT,
    "nationality" TEXT,
    "address" TEXT,
    "city" TEXT,
    "myReferralCode" TEXT,
    "usedReferralCode" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "otpCode" TEXT,
    "otpExpiresAt" TIMESTAMP(3),
    "otpAttempts" INTEGER NOT NULL DEFAULT 0,
    "otpVerified" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallets" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "balance" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "currency" "Currency" NOT NULL DEFAULT 'BDT',
    "status" "WalletStatus" NOT NULL DEFAULT 'ACTIVE',
    "lastActivity" TIMESTAMP(3),
    "totalDeposited" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "totalWithdrawn" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referral_wallets" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "balance" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "totalEarned" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "totalTransferred" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "status" "WalletStatus" NOT NULL DEFAULT 'ACTIVE',
    "lastRewardAt" TIMESTAMP(3),
    "lastTransferAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "referral_wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bonus_wallets" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "balance" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "totalEarned" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "totalTransferred" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "status" "WalletStatus" NOT NULL DEFAULT 'ACTIVE',
    "lastRewardAt" TIMESTAMP(3),
    "lastTransferAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bonus_wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_profiles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "dailyMaxAmount" DECIMAL(12,2) NOT NULL DEFAULT 50000.00,
    "dailyMaxTransactions" INTEGER NOT NULL DEFAULT 50,
    "monthlyMaxAmount" DECIMAL(12,2) NOT NULL DEFAULT 1000000.00,
    "depositBps" INTEGER NOT NULL DEFAULT 25,
    "withdrawalBps" INTEGER NOT NULL DEFAULT 50,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "kycStatus" "KycStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "fullName" TEXT,
    "dateOfBirth" TEXT,
    "nidNumber" TEXT,
    "nidFrontImage" TEXT,
    "nidBackImage" TEXT,
    "selfieImage" TEXT,
    "city" TEXT,
    "address" TEXT,
    "country" TEXT DEFAULT 'Bangladesh',
    "telegram" TEXT,
    "whatsapp" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_wallets" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "principalBalance" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "commissionBalance" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "currency" "Currency" NOT NULL DEFAULT 'BDT',
    "status" "WalletStatus" NOT NULL DEFAULT 'ACTIVE',
    "totalEarned" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "totalPaidOut" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "lastActivity" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "devices" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "deviceName" TEXT,
    "deviceModel" TEXT,
    "deviceIp" TEXT,
    "deviceLocation" TEXT,
    "imei" TEXT,
    "macAddress" TEXT,
    "activationKey" TEXT,
    "activationKeyExpiresAt" TIMESTAMP(3),
    "tokenHash" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "isOnline" BOOLEAN NOT NULL DEFAULT false,
    "lastSeen" TIMESTAMP(3),
    "registeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "totalSmsProcessed" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "agentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "devices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sms_logs" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "payoutAccountId" TEXT,
    "transactionId" TEXT,
    "rawText" TEXT NOT NULL,
    "sender" TEXT NOT NULL,
    "detectedMethod" "Channel",
    "detectedAmount" DECIMAL(12,2),
    "detectedPayer" TEXT,
    "detectedReceiver" TEXT,
    "detectedTrx" TEXT,
    "matchedPaymentId" TEXT,
    "receivedAt" TIMESTAMP(3) NOT NULL,
    "processedAt" TIMESTAMP(3),
    "status" "SmsLogStatus" NOT NULL DEFAULT 'PENDING',
    "matchConfidence" DOUBLE PRECISION,
    "metadata" JSONB,
    "failureReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sms_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agent_payout_accounts" (
    "id" TEXT NOT NULL,
    "accountLabel" TEXT,
    "accountNumber" TEXT NOT NULL,
    "accountName" TEXT NOT NULL,
    "provider" "Channel" NOT NULL,
    "mobileBankingType" "MobileBankingType" NOT NULL DEFAULT 'AGENT',
    "approvalStatus" "PayoutAccountApprovalStatus" NOT NULL DEFAULT 'PENDING',
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "requiresDevice" BOOLEAN NOT NULL DEFAULT true,
    "webhookUrl" TEXT,
    "webhookSecret" TEXT,
    "verificationNotes" TEXT,
    "deviceId" TEXT,
    "agentId" TEXT NOT NULL,
    "approvedById" TEXT,
    "approvedAt" TIMESTAMP(3),
    "totalPayouts" INTEGER NOT NULL DEFAULT 0,
    "totalAmountPaid" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "agent_payout_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mobile_banking_type_settings" (
    "id" TEXT NOT NULL,
    "provider" "Channel" NOT NULL,
    "mobileBankingType" "MobileBankingType" NOT NULL,
    "bonusPercent" INTEGER NOT NULL DEFAULT 0,
    "maxDepositAmount" DECIMAL(12,2),
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "displayPriority" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "mobile_banking_type_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transactions" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "agentId" TEXT,
    "type" "TransactionType" NOT NULL,
    "status" "TransactionStatus" NOT NULL DEFAULT 'PENDING',
    "currency" "Currency" NOT NULL DEFAULT 'BDT',
    "channel" "Channel",
    "amount" DECIMAL(12,2) NOT NULL,
    "fee" DECIMAL(12,2),
    "netAmount" DECIMAL(12,2),
    "commissionRate" INTEGER,
    "commissionAmount" DECIMAL(12,2),
    "providerTxnId" TEXT,
    "trxId" TEXT,
    "idempotencyKey" TEXT,
    "referenceId" TEXT,
    "description" TEXT,
    "failureReason" TEXT,
    "metadata" JSONB,
    "processedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "parentTransactionId" TEXT,
    "walletId" TEXT,
    "gameSessionId" TEXT,
    "gameUuid" TEXT,
    "roundId" TEXT,
    "aggregatorTxId" TEXT,
    "balanceBefore" DECIMAL(12,2),
    "balanceAfter" DECIMAL(12,2),

    CONSTRAINT "transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "turnover_requirements" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "depositTransactionId" TEXT NOT NULL,
    "requiredAmount" DECIMAL(12,2) NOT NULL,
    "fulfilledAmount" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "multiplier" DOUBLE PRECISION NOT NULL DEFAULT 1,
    "currency" "Currency" NOT NULL DEFAULT 'BDT',
    "status" "TurnoverStatus" NOT NULL DEFAULT 'PENDING',
    "completedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "cancelledReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isBonusTurnover" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "turnover_requirements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "turnover_ledger" (
    "id" TEXT NOT NULL,
    "requirementId" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "sourceTransactionId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "entryType" "TurnoverLedgerType" NOT NULL DEFAULT 'WAGER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "turnover_ledger_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TransactionToken" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "transactionId" TEXT NOT NULL,
    "isUsed" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TransactionToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "withdrawal_requests" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "userAccountNumber" TEXT,
    "userAccountName" TEXT,
    "bankName" TEXT,
    "bankRoutingNumber" TEXT,
    "bankBranch" TEXT,
    "channel" "Channel" NOT NULL,
    "channelType" "WithdrawalChannelType",
    "network" TEXT,
    "currency" "Currency" NOT NULL DEFAULT 'BDT',
    "status" "WithdrawalStatus" NOT NULL DEFAULT 'PENDING',
    "assignedAgentId" TEXT,
    "assignedAt" TIMESTAMP(3),
    "assignedBy" TEXT,
    "processedAt" TIMESTAMP(3),
    "agentConfirmedAt" TIMESTAMP(3),
    "agentNotes" TEXT,
    "disputeReason" TEXT,
    "disputeStatus" "DisputeStatus" NOT NULL DEFAULT 'NONE',
    "disputeCreatedAt" TIMESTAMP(3),
    "disputeResolvedAt" TIMESTAMP(3),
    "resolvedBy" TEXT,
    "transactionId" TEXT,
    "providerTxnId" TEXT,
    "idempotencyKey" TEXT,
    "metadata" JSONB,
    "failureReason" TEXT,
    "retryCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "agentProfileId" TEXT,

    CONSTRAINT "withdrawal_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dispute_logs" (
    "id" TEXT NOT NULL,
    "withdrawalId" TEXT NOT NULL,
    "reportedBy" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "description" TEXT,
    "evidence" TEXT,
    "status" "DisputeStatus" NOT NULL DEFAULT 'PENDING',
    "resolvedBy" TEXT,
    "resolution" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT,

    CONSTRAINT "dispute_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "top_up_proofs" (
    "id" TEXT NOT NULL,
    "agentUserId" TEXT NOT NULL,
    "method" "TopUpMethod" NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "reference" TEXT NOT NULL,
    "currency" "Currency" NOT NULL,
    "evidenceImage" TEXT,
    "verifiedByAdminId" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "status" "TopUpStatus" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "payId" TEXT,

    CONSTRAINT "top_up_proofs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payment_ids" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT 'Binance Pay',
    "description" TEXT,
    "network" TEXT,
    "walletAddress" TEXT NOT NULL,
    "qrCode" TEXT,
    "currency" "Currency" NOT NULL DEFAULT 'USDT',
    "benefits" TEXT[],
    "instructions" TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_ids_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT,
    "oldValues" JSONB,
    "newValues" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "severity" TEXT NOT NULL DEFAULT 'LOW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT,
    "metadata" JSONB,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bonuses" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "BonusType" NOT NULL,
    "systemType" "BonusSystemType" NOT NULL DEFAULT 'GENERIC',
    "title" TEXT NOT NULL DEFAULT 'Bonus',
    "amount" DECIMAL(12,2) NOT NULL,
    "percentage" DECIMAL(5,2),
    "currency" "Currency" NOT NULL DEFAULT 'BDT',
    "status" "BonusStatus" NOT NULL DEFAULT 'PENDING',
    "targetWallet" "BonusTargetWallet" NOT NULL DEFAULT 'BONUS',
    "expiresAt" TIMESTAMP(3),
    "requiresTurnover" BOOLEAN NOT NULL DEFAULT false,
    "turnoverMultiplier" DECIMAL(5,2),
    "claimedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "transactionId" TEXT,
    "approvedBy" TEXT,
    "approvedAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bonuses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bonus_configs" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "systemType" "BonusSystemType" NOT NULL DEFAULT 'GENERIC',
    "amount" DECIMAL(12,2) NOT NULL,
    "percentage" DECIMAL(5,2),
    "targetWallet" "BonusTargetWallet" NOT NULL DEFAULT 'BONUS',
    "requiresTurnover" BOOLEAN NOT NULL DEFAULT false,
    "turnoverMultiplier" DECIMAL(5,2),
    "expiresAt" TIMESTAMP(3),
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bonus_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referrals" (
    "id" TEXT NOT NULL,
    "referrerId" TEXT NOT NULL,
    "referredUserId" TEXT NOT NULL,
    "referralCode" TEXT NOT NULL,
    "rewardAmount" DECIMAL(12,2),
    "status" "ReferralStatus" NOT NULL DEFAULT 'PENDING',
    "claimed" BOOLEAN NOT NULL DEFAULT false,
    "claimedAt" TIMESTAMP(3),
    "claimTransactionId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "referrals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referral_config" (
    "id" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "minDepositAmount" DECIMAL(12,2) NOT NULL DEFAULT 500.00,
    "rewardAmount" DECIMAL(12,2) NOT NULL DEFAULT 50.00,
    "transferThreshold" DECIMAL(12,2) NOT NULL DEFAULT 300.00,
    "rewardCurrency" "Currency" NOT NULL DEFAULT 'BDT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "referral_config_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "partner_applications" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "website" TEXT,
    "trafficSource" TEXT NOT NULL,
    "message" TEXT,
    "status" "PartnerApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "reviewedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "partner_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliate_marketers" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "commissionPercentage" INTEGER NOT NULL,
    "totalEarnings" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "weeklyEarnings" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "promoCode" TEXT NOT NULL,
    "referralLink" TEXT NOT NULL,
    "status" "AffiliateStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affiliate_marketers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliate_referrals" (
    "id" TEXT NOT NULL,
    "marketerId" TEXT NOT NULL,
    "referredUserId" TEXT NOT NULL,
    "promoCode" TEXT NOT NULL,
    "registeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "totalBetLoss" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "totalCommissionEarned" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affiliate_referrals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliate_commissions" (
    "id" TEXT NOT NULL,
    "marketerId" TEXT NOT NULL,
    "weekStartDate" TIMESTAMP(3) NOT NULL,
    "weekEndDate" TIMESTAMP(3) NOT NULL,
    "totalBetLoss" DECIMAL(12,2) NOT NULL,
    "commissionPercentage" INTEGER NOT NULL,
    "commissionAmount" DECIMAL(12,2) NOT NULL,
    "status" "CommissionStatus" NOT NULL DEFAULT 'PENDING',
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affiliate_commissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliate_wallets" (
    "id" TEXT NOT NULL,
    "marketerId" TEXT NOT NULL,
    "balance" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "totalEarned" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "totalWithdrawn" DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    "status" "WalletStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affiliate_wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "affiliate_withdrawal_requests" (
    "id" TEXT NOT NULL,
    "marketerId" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,
    "paymentMethod" TEXT NOT NULL,
    "accountDetails" TEXT NOT NULL,
    "accountName" TEXT NOT NULL,
    "status" "WithdrawalStatus" NOT NULL DEFAULT 'PENDING',
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),
    "processedBy" TEXT,
    "notes" TEXT,
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "affiliate_withdrawal_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_configs" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "system_configs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_sessions" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "gameUuid" TEXT NOT NULL,
    "currency" "Currency" NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "game_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "games" (
    "uuid" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "technology" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "hasLobby" BOOLEAN NOT NULL,
    "isMobile" BOOLEAN NOT NULL,
    "hasFreespins" BOOLEAN NOT NULL,
    "hasTables" BOOLEAN NOT NULL DEFAULT false,
    "freespinValidUntilFullDay" BOOLEAN NOT NULL DEFAULT false,
    "searchText" TEXT NOT NULL,
    "label" TEXT,
    "rtp" DOUBLE PRECISION,
    "volatility" TEXT,
    "reelsCount" TEXT,
    "linesCount" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isPromoted" BOOLEAN NOT NULL DEFAULT false,
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "isPopular" BOOLEAN NOT NULL DEFAULT false,
    "isNew" BOOLEAN NOT NULL DEFAULT false,
    "isHot" BOOLEAN NOT NULL DEFAULT false,
    "isExclusive" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "customCategory" TEXT,
    "adminTags" TEXT[],
    "adminNotes" TEXT,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "playCount" INTEGER NOT NULL DEFAULT 0,
    "favoriteCount" INTEGER NOT NULL DEFAULT 0,
    "showInLobby" BOOLEAN NOT NULL DEFAULT true,
    "showInMobile" BOOLEAN NOT NULL DEFAULT true,
    "allowedCountries" TEXT[],
    "blockedCountries" TEXT[],
    "availableFrom" TIMESTAMP(3),
    "availableUntil" TIMESTAMP(3),
    "minBet" DECIMAL(20,2),
    "maxBet" DECIMAL(20,2),
    "maxWin" DECIMAL(20,2),
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "marketingBanner" TEXT,
    "rawData" JSONB NOT NULL,
    "lastSyncedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "gameProviderId" TEXT,

    CONSTRAINT "games_pkey" PRIMARY KEY ("uuid")
);

-- CreateTable
CREATE TABLE "game_tags" (
    "id" TEXT NOT NULL,
    "gameUuid" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "category" TEXT,

    CONSTRAINT "game_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_images" (
    "id" TEXT NOT NULL,
    "gameUuid" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "type" TEXT NOT NULL,

    CONSTRAINT "game_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_favorite_games" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "gameUuid" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_favorite_games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_plays" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "gameUuid" TEXT NOT NULL,
    "playCount" INTEGER NOT NULL DEFAULT 0,
    "firstPlayedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastPlayedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastDevice" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "game_plays_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_sync_logs" (
    "id" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "totalGames" INTEGER,
    "processedGames" INTEGER,
    "newGames" INTEGER,
    "updatedGames" INTEGER,
    "failedGames" INTEGER,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "durationMs" INTEGER,
    "logs" JSONB,
    "newGameDetails" JSONB,
    "updatedGameDetails" JSONB,
    "failedGameDetails" JSONB,
    "configSnapshot" JSONB,

    CONSTRAINT "game_sync_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_sync_settings" (
    "id" TEXT NOT NULL,
    "autoSyncEnabled" BOOLEAN NOT NULL DEFAULT false,
    "frequencyMinutes" INTEGER NOT NULL DEFAULT 1440,
    "rateLimitSeconds" INTEGER NOT NULL DEFAULT 1,
    "batchSize" INTEGER NOT NULL DEFAULT 50,
    "scope" TEXT NOT NULL DEFAULT 'all',
    "providerWhitelist" JSONB,
    "endpointOverride" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "game_sync_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "freespin_campaigns" (
    "id" TEXT NOT NULL,
    "freespinId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "playerName" TEXT NOT NULL,
    "currency" "Currency" NOT NULL,
    "gameUuid" TEXT NOT NULL,
    "title" TEXT,
    "terms" TEXT,
    "templateKey" TEXT,
    "quantity" INTEGER NOT NULL,
    "quantityLeft" INTEGER NOT NULL,
    "betId" INTEGER,
    "totalBetId" INTEGER,
    "denomination" DECIMAL(20,2),
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validUntil" TIMESTAMP(3) NOT NULL,
    "status" TEXT NOT NULL,
    "isCanceled" BOOLEAN NOT NULL DEFAULT false,
    "totalWin" DECIMAL(20,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freespin_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "freevoucher_campaigns" (
    "id" TEXT NOT NULL,
    "voucherId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "currency" "Currency" NOT NULL,
    "initialBalance" DECIMAL(20,2) NOT NULL,
    "maxWinnings" DECIMAL(20,2) NOT NULL,
    "playable" DECIMAL(20,2) NOT NULL,
    "winnings" DECIMAL(20,2) NOT NULL DEFAULT 0,
    "tableIds" TEXT[],
    "shortTerms" TEXT,
    "termsUrl" TEXT,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" TIMESTAMP(3) NOT NULL,
    "state" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "freevoucher_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_relations" (
    "id" TEXT NOT NULL,
    "parentGameUuid" TEXT NOT NULL,
    "relatedGameUuid" TEXT NOT NULL,

    CONSTRAINT "game_relations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jackpots" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "amount" DECIMAL(20,2) NOT NULL,
    "currency" "Currency" NOT NULL,
    "provider" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jackpots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_providers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "logoUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "game_providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "casino_carousel_items" (
    "id" TEXT NOT NULL,
    "title" TEXT,
    "subtitle" TEXT,
    "imageUrl" TEXT NOT NULL,
    "buttonLabel" TEXT,
    "buttonType" "CarouselButtonType" NOT NULL,
    "buttonTarget" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "placement" "CarouselPlacement",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "casino_carousel_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "offers" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "description" TEXT,
    "status" "OfferStatus" NOT NULL DEFAULT 'DRAFT',
    "badge" TEXT,
    "ctaLabel" TEXT,
    "ctaUrl" TEXT,
    "imageUrl" TEXT,
    "highlight" BOOLEAN NOT NULL DEFAULT false,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "offers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_myReferralCode_key" ON "users"("myReferralCode");

-- CreateIndex
CREATE INDEX "users_username_idx" ON "users"("username");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_userId_key" ON "wallets"("userId");

-- CreateIndex
CREATE INDEX "wallets_status_idx" ON "wallets"("status");

-- CreateIndex
CREATE UNIQUE INDEX "referral_wallets_userId_key" ON "referral_wallets"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "bonus_wallets_userId_key" ON "bonus_wallets"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "agent_profiles_userId_key" ON "agent_profiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "agent_profiles_nidNumber_key" ON "agent_profiles"("nidNumber");

-- CreateIndex
CREATE INDEX "agent_profiles_kycStatus_idx" ON "agent_profiles"("kycStatus");

-- CreateIndex
CREATE INDEX "agent_profiles_isActive_idx" ON "agent_profiles"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "agent_wallets_agentId_key" ON "agent_wallets"("agentId");

-- CreateIndex
CREATE UNIQUE INDEX "devices_email_key" ON "devices"("email");

-- CreateIndex
CREATE UNIQUE INDEX "devices_activationKey_key" ON "devices"("activationKey");

-- CreateIndex
CREATE UNIQUE INDEX "devices_tokenHash_key" ON "devices"("tokenHash");

-- CreateIndex
CREATE INDEX "devices_email_idx" ON "devices"("email");

-- CreateIndex
CREATE INDEX "devices_isActive_idx" ON "devices"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "sms_logs_detectedTrx_key" ON "sms_logs"("detectedTrx");

-- CreateIndex
CREATE INDEX "sms_logs_deviceId_idx" ON "sms_logs"("deviceId");

-- CreateIndex
CREATE INDEX "sms_logs_payoutAccountId_idx" ON "sms_logs"("payoutAccountId");

-- CreateIndex
CREATE INDEX "sms_logs_transactionId_idx" ON "sms_logs"("transactionId");

-- CreateIndex
CREATE INDEX "sms_logs_receivedAt_idx" ON "sms_logs"("receivedAt");

-- CreateIndex
CREATE INDEX "sms_logs_matchedPaymentId_idx" ON "sms_logs"("matchedPaymentId");

-- CreateIndex
CREATE INDEX "agent_payout_accounts_provider_mobileBankingType_idx" ON "agent_payout_accounts"("provider", "mobileBankingType");

-- CreateIndex
CREATE UNIQUE INDEX "agent_payout_accounts_agentId_accountNumber_provider_mobile_key" ON "agent_payout_accounts"("agentId", "accountNumber", "provider", "mobileBankingType");

-- CreateIndex
CREATE INDEX "mobile_banking_type_settings_isEnabled_displayPriority_idx" ON "mobile_banking_type_settings"("isEnabled", "displayPriority");

-- CreateIndex
CREATE UNIQUE INDEX "mobile_banking_type_settings_provider_mobileBankingType_key" ON "mobile_banking_type_settings"("provider", "mobileBankingType");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_providerTxnId_key" ON "transactions"("providerTxnId");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_trxId_key" ON "transactions"("trxId");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_idempotencyKey_key" ON "transactions"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "transactions_aggregatorTxId_key" ON "transactions"("aggregatorTxId");

-- CreateIndex
CREATE INDEX "transactions_userId_type_idx" ON "transactions"("userId", "type");

-- CreateIndex
CREATE INDEX "transactions_agentId_type_idx" ON "transactions"("agentId", "type");

-- CreateIndex
CREATE INDEX "transactions_status_createdAt_idx" ON "transactions"("status", "createdAt");

-- CreateIndex
CREATE INDEX "transactions_parentTransactionId_idx" ON "transactions"("parentTransactionId");

-- CreateIndex
CREATE INDEX "transactions_gameSessionId_idx" ON "transactions"("gameSessionId");

-- CreateIndex
CREATE INDEX "transactions_aggregatorTxId_idx" ON "transactions"("aggregatorTxId");

-- CreateIndex
CREATE INDEX "transactions_roundId_idx" ON "transactions"("roundId");

-- CreateIndex
CREATE UNIQUE INDEX "turnover_requirements_depositTransactionId_key" ON "turnover_requirements"("depositTransactionId");

-- CreateIndex
CREATE INDEX "turnover_requirements_userId_status_idx" ON "turnover_requirements"("userId", "status");

-- CreateIndex
CREATE INDEX "turnover_requirements_createdAt_idx" ON "turnover_requirements"("createdAt");

-- CreateIndex
CREATE INDEX "turnover_ledger_sourceTransactionId_idx" ON "turnover_ledger"("sourceTransactionId");

-- CreateIndex
CREATE INDEX "turnover_ledger_transactionId_idx" ON "turnover_ledger"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "TransactionToken_tokenHash_key" ON "TransactionToken"("tokenHash");

-- CreateIndex
CREATE INDEX "TransactionToken_transactionId_idx" ON "TransactionToken"("transactionId");

-- CreateIndex
CREATE INDEX "TransactionToken_expiresAt_idx" ON "TransactionToken"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "withdrawal_requests_transactionId_key" ON "withdrawal_requests"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "withdrawal_requests_providerTxnId_key" ON "withdrawal_requests"("providerTxnId");

-- CreateIndex
CREATE UNIQUE INDEX "withdrawal_requests_idempotencyKey_key" ON "withdrawal_requests"("idempotencyKey");

-- CreateIndex
CREATE INDEX "withdrawal_requests_userId_status_idx" ON "withdrawal_requests"("userId", "status");

-- CreateIndex
CREATE INDEX "withdrawal_requests_channel_status_idx" ON "withdrawal_requests"("channel", "status");

-- CreateIndex
CREATE INDEX "withdrawal_requests_assignedAgentId_status_idx" ON "withdrawal_requests"("assignedAgentId", "status");

-- CreateIndex
CREATE INDEX "withdrawal_requests_createdAt_idx" ON "withdrawal_requests"("createdAt");

-- CreateIndex
CREATE INDEX "top_up_proofs_agentUserId_idx" ON "top_up_proofs"("agentUserId");

-- CreateIndex
CREATE INDEX "top_up_proofs_status_idx" ON "top_up_proofs"("status");

-- CreateIndex
CREATE UNIQUE INDEX "payment_ids_walletAddress_key" ON "payment_ids"("walletAddress");

-- CreateIndex
CREATE INDEX "audit_logs_userId_idx" ON "audit_logs"("userId");

-- CreateIndex
CREATE INDEX "audit_logs_action_idx" ON "audit_logs"("action");

-- CreateIndex
CREATE INDEX "audit_logs_entityType_idx" ON "audit_logs"("entityType");

-- CreateIndex
CREATE INDEX "audit_logs_severity_idx" ON "audit_logs"("severity");

-- CreateIndex
CREATE INDEX "audit_logs_createdAt_idx" ON "audit_logs"("createdAt");

-- CreateIndex
CREATE INDEX "bonuses_userId_type_idx" ON "bonuses"("userId", "type");

-- CreateIndex
CREATE INDEX "referrals_referrerId_idx" ON "referrals"("referrerId");

-- CreateIndex
CREATE INDEX "referrals_referredUserId_idx" ON "referrals"("referredUserId");

-- CreateIndex
CREATE INDEX "referrals_referralCode_idx" ON "referrals"("referralCode");

-- CreateIndex
CREATE INDEX "partner_applications_status_idx" ON "partner_applications"("status");

-- CreateIndex
CREATE INDEX "partner_applications_email_idx" ON "partner_applications"("email");

-- CreateIndex
CREATE UNIQUE INDEX "affiliate_marketers_userId_key" ON "affiliate_marketers"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "affiliate_marketers_promoCode_key" ON "affiliate_marketers"("promoCode");

-- CreateIndex
CREATE INDEX "affiliate_marketers_status_idx" ON "affiliate_marketers"("status");

-- CreateIndex
CREATE INDEX "affiliate_marketers_promoCode_idx" ON "affiliate_marketers"("promoCode");

-- CreateIndex
CREATE UNIQUE INDEX "affiliate_referrals_referredUserId_key" ON "affiliate_referrals"("referredUserId");

-- CreateIndex
CREATE INDEX "affiliate_referrals_marketerId_idx" ON "affiliate_referrals"("marketerId");

-- CreateIndex
CREATE INDEX "affiliate_referrals_referredUserId_idx" ON "affiliate_referrals"("referredUserId");

-- CreateIndex
CREATE INDEX "affiliate_referrals_promoCode_idx" ON "affiliate_referrals"("promoCode");

-- CreateIndex
CREATE INDEX "affiliate_commissions_marketerId_idx" ON "affiliate_commissions"("marketerId");

-- CreateIndex
CREATE INDEX "affiliate_commissions_status_idx" ON "affiliate_commissions"("status");

-- CreateIndex
CREATE INDEX "affiliate_commissions_weekStartDate_weekEndDate_idx" ON "affiliate_commissions"("weekStartDate", "weekEndDate");

-- CreateIndex
CREATE UNIQUE INDEX "affiliate_wallets_marketerId_key" ON "affiliate_wallets"("marketerId");

-- CreateIndex
CREATE INDEX "affiliate_withdrawal_requests_marketerId_idx" ON "affiliate_withdrawal_requests"("marketerId");

-- CreateIndex
CREATE INDEX "affiliate_withdrawal_requests_status_idx" ON "affiliate_withdrawal_requests"("status");

-- CreateIndex
CREATE UNIQUE INDEX "system_configs_key_key" ON "system_configs"("key");

-- CreateIndex
CREATE UNIQUE INDEX "game_sessions_sessionId_key" ON "game_sessions"("sessionId");

-- CreateIndex
CREATE INDEX "game_sessions_sessionId_idx" ON "game_sessions"("sessionId");

-- CreateIndex
CREATE INDEX "game_sessions_userId_idx" ON "game_sessions"("userId");

-- CreateIndex
CREATE INDEX "game_sessions_status_idx" ON "game_sessions"("status");

-- CreateIndex
CREATE INDEX "games_searchText_idx" ON "games"("searchText");

-- CreateIndex
CREATE INDEX "games_provider_idx" ON "games"("provider");

-- CreateIndex
CREATE INDEX "games_type_idx" ON "games"("type");

-- CreateIndex
CREATE INDEX "games_isActive_idx" ON "games"("isActive");

-- CreateIndex
CREATE INDEX "games_isPromoted_idx" ON "games"("isPromoted");

-- CreateIndex
CREATE INDEX "games_isFavorite_idx" ON "games"("isFavorite");

-- CreateIndex
CREATE INDEX "games_isPopular_idx" ON "games"("isPopular");

-- CreateIndex
CREATE INDEX "games_isNew_idx" ON "games"("isNew");

-- CreateIndex
CREATE INDEX "games_isHot_idx" ON "games"("isHot");

-- CreateIndex
CREATE INDEX "games_priority_idx" ON "games"("priority");

-- CreateIndex
CREATE INDEX "games_sortOrder_idx" ON "games"("sortOrder");

-- CreateIndex
CREATE INDEX "games_viewCount_idx" ON "games"("viewCount");

-- CreateIndex
CREATE INDEX "games_playCount_idx" ON "games"("playCount");

-- CreateIndex
CREATE INDEX "game_tags_code_idx" ON "game_tags"("code");

-- CreateIndex
CREATE UNIQUE INDEX "game_tags_gameUuid_code_key" ON "game_tags"("gameUuid", "code");

-- CreateIndex
CREATE INDEX "game_images_gameUuid_idx" ON "game_images"("gameUuid");

-- CreateIndex
CREATE INDEX "user_favorite_games_createdAt_idx" ON "user_favorite_games"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "user_favorite_games_userId_gameUuid_key" ON "user_favorite_games"("userId", "gameUuid");

-- CreateIndex
CREATE INDEX "game_plays_lastPlayedAt_idx" ON "game_plays"("lastPlayedAt");

-- CreateIndex
CREATE UNIQUE INDEX "game_plays_userId_gameUuid_key" ON "game_plays"("userId", "gameUuid");

-- CreateIndex
CREATE INDEX "game_sync_logs_status_idx" ON "game_sync_logs"("status");

-- CreateIndex
CREATE INDEX "game_sync_logs_startedAt_idx" ON "game_sync_logs"("startedAt");

-- CreateIndex
CREATE INDEX "game_sync_logs_status_startedAt_idx" ON "game_sync_logs"("status", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "freespin_campaigns_freespinId_key" ON "freespin_campaigns"("freespinId");

-- CreateIndex
CREATE INDEX "freespin_campaigns_freespinId_idx" ON "freespin_campaigns"("freespinId");

-- CreateIndex
CREATE INDEX "freespin_campaigns_userId_idx" ON "freespin_campaigns"("userId");

-- CreateIndex
CREATE INDEX "freespin_campaigns_status_idx" ON "freespin_campaigns"("status");

-- CreateIndex
CREATE UNIQUE INDEX "freevoucher_campaigns_voucherId_key" ON "freevoucher_campaigns"("voucherId");

-- CreateIndex
CREATE INDEX "freevoucher_campaigns_voucherId_idx" ON "freevoucher_campaigns"("voucherId");

-- CreateIndex
CREATE INDEX "freevoucher_campaigns_userId_idx" ON "freevoucher_campaigns"("userId");

-- CreateIndex
CREATE INDEX "freevoucher_campaigns_state_idx" ON "freevoucher_campaigns"("state");

-- CreateIndex
CREATE INDEX "game_relations_parentGameUuid_idx" ON "game_relations"("parentGameUuid");

-- CreateIndex
CREATE INDEX "game_relations_relatedGameUuid_idx" ON "game_relations"("relatedGameUuid");

-- CreateIndex
CREATE UNIQUE INDEX "game_relations_parentGameUuid_relatedGameUuid_key" ON "game_relations"("parentGameUuid", "relatedGameUuid");

-- CreateIndex
CREATE INDEX "jackpots_provider_idx" ON "jackpots"("provider");

-- CreateIndex
CREATE INDEX "jackpots_currency_idx" ON "jackpots"("currency");

-- CreateIndex
CREATE UNIQUE INDEX "game_providers_name_key" ON "game_providers"("name");

-- CreateIndex
CREATE INDEX "casino_carousel_items_isActive_sortOrder_idx" ON "casino_carousel_items"("isActive", "sortOrder");

-- CreateIndex
CREATE INDEX "offers_status_sortOrder_idx" ON "offers"("status", "sortOrder");

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referral_wallets" ADD CONSTRAINT "referral_wallets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bonus_wallets" ADD CONSTRAINT "bonus_wallets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_profiles" ADD CONSTRAINT "agent_profiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_wallets" ADD CONSTRAINT "agent_wallets_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agent_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "devices" ADD CONSTRAINT "devices_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agent_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sms_logs" ADD CONSTRAINT "sms_logs_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sms_logs" ADD CONSTRAINT "sms_logs_payoutAccountId_fkey" FOREIGN KEY ("payoutAccountId") REFERENCES "agent_payout_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sms_logs" ADD CONSTRAINT "sms_logs_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_payout_accounts" ADD CONSTRAINT "agent_payout_accounts_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "devices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_payout_accounts" ADD CONSTRAINT "agent_payout_accounts_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agent_profiles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agent_payout_accounts" ADD CONSTRAINT "agent_payout_accounts_approvedById_fkey" FOREIGN KEY ("approvedById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "agent_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_parentTransactionId_fkey" FOREIGN KEY ("parentTransactionId") REFERENCES "transactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "wallets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_gameSessionId_fkey" FOREIGN KEY ("gameSessionId") REFERENCES "game_sessions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turnover_requirements" ADD CONSTRAINT "turnover_requirements_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turnover_requirements" ADD CONSTRAINT "turnover_requirements_depositTransactionId_fkey" FOREIGN KEY ("depositTransactionId") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turnover_ledger" ADD CONSTRAINT "turnover_ledger_requirementId_fkey" FOREIGN KEY ("requirementId") REFERENCES "turnover_requirements"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "turnover_ledger" ADD CONSTRAINT "turnover_ledger_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_assignedAgentId_fkey" FOREIGN KEY ("assignedAgentId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_assignedBy_fkey" FOREIGN KEY ("assignedBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_resolvedBy_fkey" FOREIGN KEY ("resolvedBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_agentProfileId_fkey" FOREIGN KEY ("agentProfileId") REFERENCES "agent_profiles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispute_logs" ADD CONSTRAINT "dispute_logs_withdrawalId_fkey" FOREIGN KEY ("withdrawalId") REFERENCES "withdrawal_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispute_logs" ADD CONSTRAINT "dispute_logs_reportedBy_fkey" FOREIGN KEY ("reportedBy") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispute_logs" ADD CONSTRAINT "dispute_logs_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispute_logs" ADD CONSTRAINT "dispute_logs_resolvedBy_fkey" FOREIGN KEY ("resolvedBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dispute_logs" ADD CONSTRAINT "dispute_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "top_up_proofs" ADD CONSTRAINT "top_up_proofs_verifiedByAdminId_fkey" FOREIGN KEY ("verifiedByAdminId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "top_up_proofs" ADD CONSTRAINT "top_up_proofs_payId_fkey" FOREIGN KEY ("payId") REFERENCES "payment_ids"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bonuses" ADD CONSTRAINT "bonuses_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bonuses" ADD CONSTRAINT "bonuses_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "transactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referredUserId_fkey" FOREIGN KEY ("referredUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_claimTransactionId_fkey" FOREIGN KEY ("claimTransactionId") REFERENCES "transactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_marketers" ADD CONSTRAINT "affiliate_marketers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_referrals" ADD CONSTRAINT "affiliate_referrals_marketerId_fkey" FOREIGN KEY ("marketerId") REFERENCES "affiliate_marketers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_referrals" ADD CONSTRAINT "affiliate_referrals_referredUserId_fkey" FOREIGN KEY ("referredUserId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_commissions" ADD CONSTRAINT "affiliate_commissions_marketerId_fkey" FOREIGN KEY ("marketerId") REFERENCES "affiliate_marketers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_wallets" ADD CONSTRAINT "affiliate_wallets_marketerId_fkey" FOREIGN KEY ("marketerId") REFERENCES "affiliate_marketers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "affiliate_withdrawal_requests" ADD CONSTRAINT "affiliate_withdrawal_requests_marketerId_fkey" FOREIGN KEY ("marketerId") REFERENCES "affiliate_marketers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_sessions" ADD CONSTRAINT "game_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "games" ADD CONSTRAINT "games_gameProviderId_fkey" FOREIGN KEY ("gameProviderId") REFERENCES "game_providers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_tags" ADD CONSTRAINT "game_tags_gameUuid_fkey" FOREIGN KEY ("gameUuid") REFERENCES "games"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_images" ADD CONSTRAINT "game_images_gameUuid_fkey" FOREIGN KEY ("gameUuid") REFERENCES "games"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_favorite_games" ADD CONSTRAINT "user_favorite_games_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_favorite_games" ADD CONSTRAINT "user_favorite_games_gameUuid_fkey" FOREIGN KEY ("gameUuid") REFERENCES "games"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_plays" ADD CONSTRAINT "game_plays_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_plays" ADD CONSTRAINT "game_plays_gameUuid_fkey" FOREIGN KEY ("gameUuid") REFERENCES "games"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freespin_campaigns" ADD CONSTRAINT "freespin_campaigns_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "freespin_campaigns" ADD CONSTRAINT "freespin_campaigns_gameUuid_fkey" FOREIGN KEY ("gameUuid") REFERENCES "games"("uuid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_relations" ADD CONSTRAINT "game_relations_parentGameUuid_fkey" FOREIGN KEY ("parentGameUuid") REFERENCES "games"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_relations" ADD CONSTRAINT "game_relations_relatedGameUuid_fkey" FOREIGN KEY ("relatedGameUuid") REFERENCES "games"("uuid") ON DELETE CASCADE ON UPDATE CASCADE;
