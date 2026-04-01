import { prisma } from '@/lib/db';

// Audit Action Types
export enum AuditAction {
  // User Actions
  USER_CREATED = 'USER_CREATED',
  USER_UPDATED = 'USER_UPDATED',
  USER_DELETED = 'USER_DELETED',
  USER_ACTIVATED = 'USER_ACTIVATED',
  USER_DEACTIVATED = 'USER_DEACTIVATED',
  USER_LOGIN = 'USER_LOGIN',
  USER_LOGOUT = 'USER_LOGOUT',
  USER_LOGIN_FAILED = 'USER_LOGIN_FAILED',
  USER_PASSWORD_CHANGED = 'USER_PASSWORD_CHANGED',
  USER_PROFILE_UPDATED = 'USER_PROFILE_UPDATED',

  // Wallet Actions
  WALLET_CREATED = 'WALLET_CREATED',
  WALLET_UPDATED = 'WALLET_UPDATED',
  WALLET_FROZEN = 'WALLET_FROZEN',
  WALLET_UNFROZEN = 'WALLET_UNFROZEN',
  WALLET_BALANCE_ADJUSTED = 'WALLET_BALANCE_ADJUSTED',

  // Transaction Actions
  TRANSACTION_CREATED = 'TRANSACTION_CREATED',
  TRANSACTION_UPDATED = 'TRANSACTION_UPDATED',
  TRANSACTION_COMPLETED = 'TRANSACTION_COMPLETED',
  TRANSACTION_FAILED = 'TRANSACTION_FAILED',
  TRANSACTION_CANCELLED = 'TRANSACTION_CANCELLED',

  // Deposit Actions
  DEPOSIT_INITIATED = 'DEPOSIT_INITIATED',
  DEPOSIT_PROCESSED = 'DEPOSIT_PROCESSED',
  DEPOSIT_FAILED = 'DEPOSIT_FAILED',
  DEPOSIT_CANCELLED = 'DEPOSIT_CANCELLED',
  DEPOSIT_VERIFIED = 'DEPOSIT_VERIFIED',

  // Withdrawal Actions
  WITHDRAWAL_REQUESTED = 'WITHDRAWAL_REQUESTED',
  WITHDRAWAL_ASSIGNED = 'WITHDRAWAL_ASSIGNED',
  WITHDRAWAL_PROCESSED = 'WITHDRAWAL_PROCESSED',
  WITHDRAWAL_COMPLETED = 'WITHDRAWAL_COMPLETED',
  WITHDRAWAL_FAILED = 'WITHDRAWAL_FAILED',
  WITHDRAWAL_CANCELLED = 'WITHDRAWAL_CANCELLED',
  WITHDRAWAL_DISPUTED = 'WITHDRAWAL_DISPUTED',
  WITHDRAWAL_RESOLVED = 'WITHDRAWAL_RESOLVED',

  // Agent Actions
  AGENT_CREATED = 'AGENT_CREATED',
  AGENT_UPDATED = 'AGENT_UPDATED',
  AGENT_ACTIVATED = 'AGENT_ACTIVATED',
  AGENT_DEACTIVATED = 'AGENT_DEACTIVATED',
  AGENT_KYC_APPROVED = 'AGENT_KYC_APPROVED',
  AGENT_KYC_REJECTED = 'AGENT_KYC_REJECTED',
  AGENT_COMMISSION_UPDATED = 'AGENT_COMMISSION_UPDATED',
  AGENT_LIMITS_UPDATED = 'AGENT_LIMITS_UPDATED',
  AGENT_TOP_UP_APPROVED = 'AGENT_TOP_UP_APPROVED',
  AGENT_TOP_UP_REJECTED = 'AGENT_TOP_UP_REJECTED',

  // System Actions
  CONFIG_UPDATED = 'CONFIG_UPDATED',
  CONFIG_CREATED = 'CONFIG_CREATED',
  CONFIG_DELETED = 'CONFIG_DELETED',
  SYSTEM_MAINTENANCE = 'SYSTEM_MAINTENANCE',
  SYSTEM_BACKUP = 'SYSTEM_BACKUP',

  // Security Actions
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  MULTIPLE_FAILED_LOGINS = 'MULTIPLE_FAILED_LOGINS',
  UNAUTHORIZED_ACCESS = 'UNAUTHORIZED_ACCESS',
  PERMISSION_DENIED = 'PERMISSION_DENIED',
  SECURITY_BREACH = 'SECURITY_BREACH',

  // Financial Actions
  PAYMENT_PROCESSED = 'PAYMENT_PROCESSED',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  REFUND_PROCESSED = 'REFUND_PROCESSED',
  CHARGEBACK_RECEIVED = 'CHARGEBACK_RECEIVED',
  FRAUD_DETECTED = 'FRAUD_DETECTED',

  // Admin Actions
  ADMIN_ACTION = 'ADMIN_ACTION',
  BULK_OPERATION = 'BULK_OPERATION',
  DATA_EXPORT = 'DATA_EXPORT',
  DATA_IMPORT = 'DATA_IMPORT',
  SYSTEM_RESET = 'SYSTEM_RESET'
}

// Audit Severity Levels
export enum AuditSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

// Entity Types
export enum AuditEntityType {
  USER = 'User',
  WALLET = 'Wallet',
  TRANSACTION = 'Transaction',
  DEPOSIT = 'Deposit',
  WITHDRAWAL = 'Withdrawal',
  AGENT = 'Agent',
  AGENT_PROFILE = 'AgentProfile',
  AGENT_WALLET = 'AgentWallet',
  SYSTEM_CONFIG = 'SystemConfig',
  PAYMENT_METHOD = 'PaymentMethod',
  DISPUTE = 'Dispute',
  TOP_UP_PROOF = 'TopUpProof',
  AUTH = 'Auth',
  SYSTEM = 'System',
  SECURITY = 'Security',
  FINANCIAL = 'Financial'
}

// Audit Log Interface
export interface AuditLogData {
  action: AuditAction;
  entityType: AuditEntityType;
  entityId?: string;
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  severity?: AuditSeverity;
  description?: string;
  metadata?: Record<string, any>;
  userId?: string;
  ipAddress?: string;
  userAgent?: string;
}

// Get severity based on action
function getSeverityForAction(action: AuditAction): AuditSeverity {
  const criticalActions = [
    AuditAction.USER_DELETED,
    AuditAction.WALLET_FROZEN,
    AuditAction.SECURITY_BREACH,
    AuditAction.FRAUD_DETECTED,
    AuditAction.UNAUTHORIZED_ACCESS,
    AuditAction.SYSTEM_RESET,
    AuditAction.MULTIPLE_FAILED_LOGINS
  ];

  const highActions = [
    AuditAction.USER_DEACTIVATED,
    AuditAction.WITHDRAWAL_PROCESSED,
    AuditAction.WITHDRAWAL_COMPLETED,
    AuditAction.WITHDRAWAL_DISPUTED,
    AuditAction.CONFIG_UPDATED,
    AuditAction.CHARGEBACK_RECEIVED,
    AuditAction.ADMIN_ACTION,
    AuditAction.SUSPICIOUS_ACTIVITY
  ];

  const mediumActions = [
    AuditAction.USER_CREATED,
    AuditAction.USER_UPDATED,
    AuditAction.TRANSACTION_COMPLETED,
    AuditAction.DEPOSIT_PROCESSED,
    AuditAction.AGENT_CREATED,
    AuditAction.AGENT_UPDATED,
    AuditAction.PAYMENT_PROCESSED,
    AuditAction.REFUND_PROCESSED
  ];

  if (criticalActions.includes(action)) return AuditSeverity.CRITICAL;
  if (highActions.includes(action)) return AuditSeverity.HIGH;
  if (mediumActions.includes(action)) return AuditSeverity.MEDIUM;
  return AuditSeverity.LOW;
}

// Get client IP address (server-side only)
async function getClientIP(): Promise<string | undefined> {
  try {
    // Only try to get headers in server context
    if (typeof window === 'undefined') {
      const headersModule = await import('next/headers');
      const headersList = await headersModule.headers();
      const forwarded = headersList.get('x-forwarded-for');
      const realIP = headersList.get('x-real-ip');

      if (forwarded) {
        return forwarded.split(',')[0].trim();
      }
      if (realIP) {
        return realIP;
      }
    }
    return undefined;
  } catch (error) {
    console.error('Error getting client IP:', error);
    return undefined;
  }
}

// Get user agent (server-side only)
async function getUserAgent(): Promise<string | undefined> {
  try {
    // Only try to get headers in server context
    if (typeof window === 'undefined') {
      const headersModule = await import('next/headers');
      const headersList = await headersModule.headers();
      return headersList.get('user-agent') || undefined;
    }
    return undefined;
  } catch (error) {
    console.error('Error getting user agent:', error);
    return undefined;
  }
}

// Main audit write function
export async function writeAuditLog(data: AuditLogData): Promise<void> {
  try {
    const {
      action,
      entityType,
      entityId,
      oldValues,
      newValues,
      severity = getSeverityForAction(action),
      description,
      metadata,
      userId,
      ipAddress,
      userAgent
    } = data;

    // Get IP and User Agent if not provided
    const clientIP = ipAddress || (await getClientIP());
    const clientUserAgent = userAgent || (await getUserAgent());

    // Create audit log entry
    await prisma.auditLog.create({
      data: {
        userId: userId || null,
        action,
        entityType,
        entityId: entityId || null,
        oldValues: oldValues ? JSON.stringify(oldValues) : undefined,
        newValues: newValues ? JSON.stringify(newValues) : undefined,
        ipAddress: clientIP || null,
        userAgent: clientUserAgent || null,
        createdAt: new Date(),
        description,
        metadata: metadata ? JSON.stringify(metadata) : undefined
      }
    });

    // Log to console for development
    if (process.env.NODE_ENV === 'development') {
      console.log('🔍 Audit Log:', {
        action,
        entityType,
        entityId,
        severity,
        userId,
        timestamp: new Date().toISOString()
      });
    }

    // For critical events, you might want to send alerts
    if (severity === AuditSeverity.CRITICAL) {
      console.error('🚨 CRITICAL AUDIT EVENT:', {
        action,
        entityType,
        entityId,
        userId,
        timestamp: new Date().toISOString()
      });
      // Here you could integrate with alerting systems like Slack, email, etc.
    }
  } catch (error) {
    console.error('Failed to write audit log:', error);
    // Don't throw error to prevent breaking the main flow
    // But log it for debugging
  }
}

// Convenience functions for common audit actions

// User audit functions
export async function auditUserCreated(
  userId: string,
  userData: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.USER_CREATED,
    entityType: AuditEntityType.USER,
    entityId: userId,
    newValues: userData,
    description: `User created: ${userData.name || userData.email}`
  });
}

export async function auditUserUpdated(
  userId: string,
  oldData: Record<string, any>,
  newData: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.USER_UPDATED,
    entityType: AuditEntityType.USER,
    entityId: userId,
    oldValues: oldData,
    newValues: newData,
    description: `User updated: ${newData.name || newData.email}`
  });
}

export async function auditUserLogin(
  userId: string,
  success: boolean = true
): Promise<void> {
  await writeAuditLog({
    action: success ? AuditAction.USER_LOGIN : AuditAction.USER_LOGIN_FAILED,
    entityType: AuditEntityType.AUTH,
    entityId: userId,
    description: success ? 'User login successful' : 'User login failed'
  });
}

// Transaction audit functions
export async function auditTransactionCreated(
  transactionId: string,
  transactionData: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.TRANSACTION_CREATED,
    entityType: AuditEntityType.TRANSACTION,
    entityId: transactionId,
    newValues: transactionData,
    description: `Transaction created: ${transactionData.type} - ${transactionData.amount}`
  });
}

export async function auditTransactionStatusChange(
  transactionId: string,
  oldStatus: string,
  newStatus: string
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.TRANSACTION_UPDATED,
    entityType: AuditEntityType.TRANSACTION,
    entityId: transactionId,
    oldValues: { status: oldStatus },
    newValues: { status: newStatus },
    description: `Transaction status changed from ${oldStatus} to ${newStatus}`
  });
}

// Withdrawal audit functions
export async function auditWithdrawalRequested(
  withdrawalId: string,
  withdrawalData: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.WITHDRAWAL_REQUESTED,
    entityType: AuditEntityType.WITHDRAWAL,
    entityId: withdrawalId,
    newValues: withdrawalData,
    description: `Withdrawal requested: ${withdrawalData.amount}`
  });
}

export async function auditWithdrawalProcessed(
  withdrawalId: string,
  oldData: Record<string, any>,
  newData: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.WITHDRAWAL_PROCESSED,
    entityType: AuditEntityType.WITHDRAWAL,
    entityId: withdrawalId,
    oldValues: oldData,
    newValues: newData,
    description: `Withdrawal processed: ${newData.amount}`
  });
}

// Agent audit functions
export async function auditAgentCreated(
  agentId: string,
  agentData: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.AGENT_CREATED,
    entityType: AuditEntityType.AGENT,
    entityId: agentId,
    newValues: agentData,
    description: `Agent created: ${agentData.fullName || agentData.userId}`
  });
}

export async function auditAgentKycStatusChange(
  agentId: string,
  oldStatus: string,
  newStatus: string
): Promise<void> {
  await writeAuditLog({
    action:
      newStatus === 'APPROVED'
        ? AuditAction.AGENT_KYC_APPROVED
        : AuditAction.AGENT_KYC_REJECTED,
    entityType: AuditEntityType.AGENT_PROFILE,
    entityId: agentId,
    oldValues: { kycStatus: oldStatus },
    newValues: { kycStatus: newStatus },
    description: `Agent KYC status changed from ${oldStatus} to ${newStatus}`
  });
}

// System audit functions
export async function auditConfigUpdated(
  configKey: string,
  oldValue: any,
  newValue: any
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.CONFIG_UPDATED,
    entityType: AuditEntityType.SYSTEM_CONFIG,
    entityId: configKey,
    oldValues: { value: oldValue },
    newValues: { value: newValue },
    description: `System config updated: ${configKey}`
  });
}

// Security audit functions
export async function auditSuspiciousActivity(
  description: string,
  metadata?: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.SUSPICIOUS_ACTIVITY,
    entityType: AuditEntityType.SECURITY,
    severity: AuditSeverity.HIGH,
    description,
    metadata
  });
}

export async function auditUnauthorizedAccess(
  userId: string,
  resource: string
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.UNAUTHORIZED_ACCESS,
    entityType: AuditEntityType.SECURITY,
    entityId: userId,
    severity: AuditSeverity.CRITICAL,
    description: `Unauthorized access attempt to ${resource}`,
    metadata: { resource }
  });
}

// Financial audit functions
export async function auditPaymentProcessed(
  paymentId: string,
  paymentData: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.PAYMENT_PROCESSED,
    entityType: AuditEntityType.FINANCIAL,
    entityId: paymentId,
    newValues: paymentData,
    description: `Payment processed: ${paymentData.amount} ${paymentData.currency}`
  });
}

export async function auditFraudDetected(
  description: string,
  metadata?: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action: AuditAction.FRAUD_DETECTED,
    entityType: AuditEntityType.FINANCIAL,
    severity: AuditSeverity.CRITICAL,
    description,
    metadata
  });
}

// Generic audit function for custom actions
export async function auditCustomAction(
  action: AuditAction,
  entityType: AuditEntityType,
  entityId: string,
  data: {
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    description?: string;
    metadata?: Record<string, any>;
    userId?: string;
    severity?: AuditSeverity;
  }
): Promise<void> {
  await writeAuditLog({
    action,
    entityType,
    entityId,
    ...data
  });
}
