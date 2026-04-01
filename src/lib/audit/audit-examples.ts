/**
 * Audit Logging Examples
 *
 * This file contains examples of how to use the audit logging system
 * throughout your application. Copy and adapt these patterns as needed.
 */

import {
  AuditAction,
  auditAgentCreated,
  auditAgentKycStatusChange,
  auditConfigUpdated,
  auditCustomAction,
  AuditEntityType,
  auditFraudDetected,
  auditPaymentProcessed,
  AuditSeverity,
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

// ========================================
// USER MANAGEMENT EXAMPLES
// ========================================

// Example 1: User Registration
export async function createUserExample(userData: {
  name: string;
  email: string;
  username: string;
  role: string;
}) {
  // Your user creation logic here
  const newUser = { id: 'user_123', ...userData };

  // Audit the user creation
  await auditUserCreated(newUser.id, {
    name: newUser.name,
    email: newUser.email,
    username: newUser.username,
    role: newUser.role
  });

  return newUser;
}

// Example 2: User Profile Update
export async function updateUserProfileExample(
  userId: string,
  oldData: any,
  newData: any
) {
  // Your user update logic here

  // Audit the user update
  await auditUserUpdated(userId, oldData, newData);
}

// Example 3: User Login
export async function loginUserExample(userId: string, success: boolean) {
  // Your login logic here

  // Audit the login attempt
  await auditUserLogin(userId, success);
}

// ========================================
// TRANSACTION EXAMPLES
// ========================================

// Example 4: Create Transaction
export async function createTransactionExample(transactionData: {
  id: string;
  type: string;
  amount: number;
  currency: string;
  userId: string;
}) {
  // Your transaction creation logic here

  // Audit the transaction creation
  await auditTransactionCreated(transactionData.id, {
    type: transactionData.type,
    amount: transactionData.amount,
    currency: transactionData.currency,
    userId: transactionData.userId
  });
}

// Example 5: Update Transaction Status
export async function updateTransactionStatusExample(
  transactionId: string,
  oldStatus: string,
  newStatus: string
) {
  // Your transaction update logic here

  // Audit the status change
  await auditTransactionStatusChange(transactionId, oldStatus, newStatus);
}

// ========================================
// WITHDRAWAL EXAMPLES
// ========================================

// Example 6: Withdrawal Request
export async function requestWithdrawalExample(withdrawalData: {
  id: string;
  amount: number;
  userId: string;
  accountNumber: string;
}) {
  // Your withdrawal request logic here

  // Audit the withdrawal request
  await auditWithdrawalRequested(withdrawalData.id, {
    amount: withdrawalData.amount,
    userId: withdrawalData.userId,
    accountNumber: withdrawalData.accountNumber
  });
}

// Example 7: Process Withdrawal
export async function processWithdrawalExample(
  withdrawalId: string,
  oldData: any,
  newData: any
) {
  // Your withdrawal processing logic here

  // Audit the withdrawal processing
  await auditWithdrawalProcessed(withdrawalId, oldData, newData);
}

// ========================================
// AGENT MANAGEMENT EXAMPLES
// ========================================

// Example 8: Create Agent
export async function createAgentExample(agentData: {
  id: string;
  userId: string;
  fullName: string;
  dailyMaxAmount: number;
}) {
  // Your agent creation logic here

  // Audit the agent creation
  await auditAgentCreated(agentData.id, {
    userId: agentData.userId,
    fullName: agentData.fullName,
    dailyMaxAmount: agentData.dailyMaxAmount
  });
}

// Example 9: Update Agent KYC Status
export async function updateAgentKycExample(
  agentId: string,
  oldStatus: string,
  newStatus: string
) {
  // Your KYC update logic here

  // Audit the KYC status change
  await auditAgentKycStatusChange(agentId, oldStatus, newStatus);
}

// ========================================
// SYSTEM CONFIGURATION EXAMPLES
// ========================================

// Example 10: Update System Config
export async function updateSystemConfigExample(
  configKey: string,
  oldValue: any,
  newValue: any
) {
  // Your config update logic here

  // Audit the config update
  await auditConfigUpdated(configKey, oldValue, newValue);
}

// ========================================
// SECURITY EXAMPLES
// ========================================

// Example 11: Suspicious Activity
export async function handleSuspiciousActivityExample(
  description: string,
  metadata: any
) {
  // Your suspicious activity handling logic here

  // Audit the suspicious activity
  await auditSuspiciousActivity(description, metadata);
}

// Example 12: Unauthorized Access
export async function handleUnauthorizedAccessExample(
  userId: string,
  resource: string
) {
  // Your unauthorized access handling logic here

  // Audit the unauthorized access
  await auditUnauthorizedAccess(userId, resource);
}

// ========================================
// FINANCIAL EXAMPLES
// ========================================

// Example 13: Payment Processing
export async function processPaymentExample(paymentData: {
  id: string;
  amount: number;
  currency: string;
  method: string;
}) {
  // Your payment processing logic here

  // Audit the payment processing
  await auditPaymentProcessed(paymentData.id, {
    amount: paymentData.amount,
    currency: paymentData.currency,
    method: paymentData.method
  });
}

// Example 14: Fraud Detection
export async function handleFraudDetectionExample(
  description: string,
  metadata: any
) {
  // Your fraud detection logic here

  // Audit the fraud detection
  await auditFraudDetected(description, metadata);
}

// ========================================
// CUSTOM AUDIT EXAMPLES
// ========================================

// Example 15: Custom Action
export async function customActionExample() {
  // Your custom business logic here

  // Audit the custom action
  await auditCustomAction(
    AuditAction.ADMIN_ACTION,
    AuditEntityType.SYSTEM,
    'custom_action_123',
    {
      description: 'Custom admin action performed',
      metadata: {
        customField: 'customValue',
        timestamp: new Date().toISOString()
      },
      severity: AuditSeverity.MEDIUM
    }
  );
}

// Example 16: Bulk Operation
export async function bulkOperationExample(
  operationType: string,
  affectedRecords: number
) {
  // Your bulk operation logic here

  // Audit the bulk operation
  await writeAuditLog({
    action: AuditAction.BULK_OPERATION,
    entityType: AuditEntityType.SYSTEM,
    description: `Bulk ${operationType} operation completed`,
    metadata: {
      operationType,
      affectedRecords,
      timestamp: new Date().toISOString()
    },
    severity: AuditSeverity.HIGH
  });
}

// ========================================
// API ROUTE EXAMPLES
// ========================================

// Example 17: API Route with Audit
export async function apiRouteWithAuditExample(req: Request, userId: string) {
  try {
    // Your API logic here
    const result = { success: true, data: 'some data' };

    // Audit successful API call
    await writeAuditLog({
      action: AuditAction.ADMIN_ACTION,
      entityType: AuditEntityType.SYSTEM,
      userId,
      description: 'API endpoint accessed successfully',
      metadata: {
        endpoint: req.url,
        method: req.method,
        timestamp: new Date().toISOString()
      }
    });

    return result;
  } catch (error) {
    // Audit failed API call
    await writeAuditLog({
      action: AuditAction.SYSTEM_MAINTENANCE,
      entityType: AuditEntityType.SYSTEM,
      userId,
      severity: AuditSeverity.HIGH,
      description: 'API endpoint failed',
      metadata: {
        endpoint: req.url,
        method: req.method,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      }
    });

    throw error;
  }
}

// ========================================
// MIDDLEWARE EXAMPLES
// ========================================

// Example 18: Express-style middleware
export function auditMiddlewareExample(req: any, res: any, next: any) {
  const startTime = Date.now();

  // Override res.end to capture response
  const originalEnd = res.end;
  res.end = function (chunk: any, encoding: any) {
    const duration = Date.now() - startTime;

    // Audit the request
    writeAuditLog({
      action: AuditAction.ADMIN_ACTION,
      entityType: AuditEntityType.SYSTEM,
      description: `${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`,
      metadata: {
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        duration,
        userAgent: req.headers['user-agent'],
        ip: req.ip
      }
    }).catch(console.error);

    originalEnd.call(this, chunk, encoding);
  };

  next();
}

// ========================================
// ERROR HANDLING EXAMPLES
// ========================================

// Example 19: Error with Audit
export async function handleErrorWithAuditExample(error: Error, context: any) {
  // Log the error
  console.error('Error occurred:', error);

  // Audit the error
  await writeAuditLog({
    action: AuditAction.SYSTEM_MAINTENANCE,
    entityType: AuditEntityType.SYSTEM,
    severity: AuditSeverity.HIGH,
    description: `System error: ${error.message}`,
    metadata: {
      error: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString()
    }
  });
}

// ========================================
// BATCH AUDIT EXAMPLES
// ========================================

// Example 20: Batch Audit Operations
export async function batchAuditExample(
  operations: Array<{
    action: AuditAction;
    entityType: AuditEntityType;
    entityId: string;
    data: any;
  }>
) {
  // Process all operations
  const auditPromises = operations.map((op) =>
    writeAuditLog({
      action: op.action,
      entityType: op.entityType,
      entityId: op.entityId,
      newValues: op.data,
      description: `Batch operation: ${op.action} on ${op.entityType}`
    })
  );

  // Execute all audit logs in parallel
  await Promise.all(auditPromises);
}
