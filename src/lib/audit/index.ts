/**
 * Audit Logging System
 *
 * A comprehensive audit logging system for tracking all user actions,
 * system events, and security activities in your application.
 *
 * @example
 * ```typescript
 * import { writeAuditLog, AuditAction, AuditEntityType } from '@/lib/audit';
 *
 * await writeAuditLog({
 *   action: AuditAction.USER_CREATED,
 *   entityType: AuditEntityType.USER,
 *   entityId: 'user_123',
 *   newValues: { name: 'John Doe', email: 'john@example.com' }
 * });
 * ```
 */

// Main audit logger
export {
  AuditAction,
  AuditEntityType,
  AuditSeverity,
  auditAgentCreated,
  auditAgentKycStatusChange,
  auditConfigUpdated,
  auditCustomAction,
  auditFraudDetected,
  auditPaymentProcessed,
  auditSuspiciousActivity,
  auditTransactionCreated,
  auditTransactionStatusChange,
  auditUnauthorizedAccess,
  auditUserCreated,
  auditUserLogin,
  auditUserUpdated,
  auditWithdrawalProcessed,
  auditWithdrawalRequested,
  writeAuditLog
} from './audit-logger';

// Audit middleware
export {
  auditAdminAction,
  auditApiCall,
  auditFinancialAction,
  auditMiddleware,
  auditSecurityEvent,
  auditUserAction
} from './audit-middleware';

// Types
export type { AuditLogData } from './audit-logger';

// Re-export everything for convenience
export * from './audit-logger';
export * from './audit-middleware';
