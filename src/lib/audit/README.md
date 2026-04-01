# Audit Logging System

A comprehensive audit logging system for tracking all user actions, system events, and security activities in your application.

## Features

- ✅ **Standardized Audit Format** - Consistent logging across the entire application
- ✅ **Severity Levels** - LOW, MEDIUM, HIGH, CRITICAL classification
- ✅ **Action Types** - Predefined actions for common operations
- ✅ **Entity Types** - Categorized by entity type (User, Transaction, etc.)
- ✅ **Automatic IP/User Agent** - Captures client information automatically
- ✅ **Error Handling** - Graceful error handling that won't break your app
- ✅ **Development Logging** - Console logging in development mode
- ✅ **Critical Event Alerts** - Automatic alerting for critical events
- ✅ **Database Integration** - Prisma integration with proper indexing
- ✅ **TypeScript Support** - Full TypeScript support with type safety

## Quick Start

### 1. Basic Usage

```typescript
import {
  writeAuditLog,
  AuditAction,
  AuditEntityType
} from '@/lib/audit/audit-logger';

// Simple audit log
await writeAuditLog({
  action: AuditAction.USER_CREATED,
  entityType: AuditEntityType.USER,
  entityId: 'user_123',
  newValues: { name: 'John Doe', email: 'john@example.com' },
  description: 'User created successfully'
});
```

### 2. Using Convenience Functions

```typescript
import {
  auditUserCreated,
  auditUserLogin,
  auditTransactionCreated
} from '@/lib/audit/audit-logger';

// User operations
await auditUserCreated('user_123', {
  name: 'John Doe',
  email: 'john@example.com'
});
await auditUserLogin('user_123', true); // true for success, false for failure

// Transaction operations
await auditTransactionCreated('txn_456', {
  type: 'DEPOSIT',
  amount: 1000,
  currency: 'BDT'
});
```

### 3. API Route Integration

```typescript
import {
  auditApiCall,
  AuditAction,
  AuditEntityType
} from '@/lib/audit/audit-middleware';

export async function POST(req: Request) {
  try {
    // Your API logic here
    const result = await processWithdrawal(data);

    // Audit the API call
    await auditApiCall(
      req,
      AuditAction.WITHDRAWAL_PROCESSED,
      AuditEntityType.WITHDRAWAL,
      result.id,
      result
    );

    return Response.json(result);
  } catch (error) {
    // Audit the error
    await auditApiCall(
      req,
      AuditAction.SYSTEM_MAINTENANCE,
      AuditEntityType.SYSTEM,
      undefined,
      { error: error.message }
    );
    throw error;
  }
}
```

## Available Actions

### User Actions

- `USER_CREATED` - New user registration
- `USER_UPDATED` - User profile updates
- `USER_DELETED` - User account deletion
- `USER_ACTIVATED` - User account activation
- `USER_DEACTIVATED` - User account deactivation
- `USER_LOGIN` - Successful login
- `USER_LOGOUT` - User logout
- `USER_LOGIN_FAILED` - Failed login attempt
- `USER_PASSWORD_CHANGED` - Password change
- `USER_PROFILE_UPDATED` - Profile information update

### Wallet Actions

- `WALLET_CREATED` - New wallet creation
- `WALLET_UPDATED` - Wallet updates
- `WALLET_FROZEN` - Wallet frozen
- `WALLET_UNFROZEN` - Wallet unfrozen
- `WALLET_BALANCE_ADJUSTED` - Balance adjustments

### Transaction Actions

- `TRANSACTION_CREATED` - New transaction
- `TRANSACTION_UPDATED` - Transaction updates
- `TRANSACTION_COMPLETED` - Transaction completion
- `TRANSACTION_FAILED` - Transaction failure
- `TRANSACTION_CANCELLED` - Transaction cancellation

### Deposit Actions

- `DEPOSIT_INITIATED` - Deposit initiation
- `DEPOSIT_PROCESSED` - Deposit processing
- `DEPOSIT_FAILED` - Deposit failure
- `DEPOSIT_CANCELLED` - Deposit cancellation
- `DEPOSIT_VERIFIED` - Deposit verification

### Withdrawal Actions

- `WITHDRAWAL_REQUESTED` - Withdrawal request
- `WITHDRAWAL_ASSIGNED` - Withdrawal assignment
- `WITHDRAWAL_PROCESSED` - Withdrawal processing
- `WITHDRAWAL_COMPLETED` - Withdrawal completion
- `WITHDRAWAL_FAILED` - Withdrawal failure
- `WITHDRAWAL_CANCELLED` - Withdrawal cancellation
- `WITHDRAWAL_DISPUTED` - Withdrawal dispute
- `WITHDRAWAL_RESOLVED` - Withdrawal resolution

### Agent Actions

- `AGENT_CREATED` - Agent creation
- `AGENT_UPDATED` - Agent updates
- `AGENT_ACTIVATED` - Agent activation
- `AGENT_DEACTIVATED` - Agent deactivation
- `AGENT_KYC_APPROVED` - KYC approval
- `AGENT_KYC_REJECTED` - KYC rejection
- `AGENT_COMMISSION_UPDATED` - Commission updates
- `AGENT_LIMITS_UPDATED` - Limit updates

### System Actions

- `CONFIG_UPDATED` - Configuration updates
- `CONFIG_CREATED` - Configuration creation
- `CONFIG_DELETED` - Configuration deletion
- `SYSTEM_MAINTENANCE` - System maintenance
- `SYSTEM_BACKUP` - System backup

### Security Actions

- `SUSPICIOUS_ACTIVITY` - Suspicious activity detected
- `MULTIPLE_FAILED_LOGINS` - Multiple failed login attempts
- `UNAUTHORIZED_ACCESS` - Unauthorized access attempt
- `PERMISSION_DENIED` - Permission denied
- `SECURITY_BREACH` - Security breach detected

### Financial Actions

- `PAYMENT_PROCESSED` - Payment processing
- `PAYMENT_FAILED` - Payment failure
- `REFUND_PROCESSED` - Refund processing
- `CHARGEBACK_RECEIVED` - Chargeback received
- `FRAUD_DETECTED` - Fraud detection

### Admin Actions

- `ADMIN_ACTION` - General admin action
- `BULK_OPERATION` - Bulk operations
- `DATA_EXPORT` - Data export
- `DATA_IMPORT` - Data import
- `SYSTEM_RESET` - System reset

## Entity Types

- `User` - User accounts
- `Wallet` - User wallets
- `Transaction` - Financial transactions
- `Deposit` - Deposit operations
- `Withdrawal` - Withdrawal operations
- `Agent` - Agent accounts
- `AgentProfile` - Agent profiles
- `AgentWallet` - Agent wallets
- `SystemConfig` - System configuration
- `PaymentMethod` - Payment methods
- `Dispute` - Dispute records
- `TopUpProof` - Top-up proofs
- `Auth` - Authentication events
- `System` - System events
- `Security` - Security events
- `Financial` - Financial events

## Severity Levels

- `LOW` - Informational events (default)
- `MEDIUM` - Important events requiring attention
- `HIGH` - Critical events requiring immediate attention
- `CRITICAL` - Emergency events requiring immediate action

## Database Schema

The audit system uses the `AuditLog` table with the following structure:

```sql
CREATE TABLE audit_logs (
  id         TEXT PRIMARY KEY,
  userId     TEXT,
  action     TEXT NOT NULL,
  entityType TEXT NOT NULL,
  entityId   TEXT,
  oldValues  JSON,
  newValues  JSON,
  ipAddress  TEXT,
  userAgent  TEXT,
  severity   TEXT DEFAULT 'LOW',
  createdAt  TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_audit_logs_user_id ON audit_logs(userId);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entityType);
CREATE INDEX idx_audit_logs_severity ON audit_logs(severity);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(createdAt);
```

## Best Practices

### 1. Always Audit Critical Operations

```typescript
// ✅ Good - Audit critical operations
await auditWithdrawalProcessed(withdrawalId, oldData, newData);

// ❌ Bad - Missing audit for critical operation
await processWithdrawal(withdrawalId, newData);
```

### 2. Include Relevant Context

```typescript
// ✅ Good - Include relevant context
await writeAuditLog({
  action: AuditAction.USER_UPDATED,
  entityType: AuditEntityType.USER,
  entityId: userId,
  oldValues: { role: 'USER' },
  newValues: { role: 'ADMIN' },
  description: 'User role upgraded from USER to ADMIN'
});

// ❌ Bad - Missing context
await writeAuditLog({
  action: AuditAction.USER_UPDATED,
  entityType: AuditEntityType.USER,
  entityId: userId
});
```

### 3. Use Appropriate Severity Levels

```typescript
// ✅ Good - Use appropriate severity
await writeAuditLog({
  action: AuditAction.SECURITY_BREACH,
  entityType: AuditEntityType.SECURITY,
  severity: AuditSeverity.CRITICAL,
  description: 'Security breach detected'
});

// ❌ Bad - Wrong severity level
await writeAuditLog({
  action: AuditAction.SECURITY_BREACH,
  entityType: AuditEntityType.SECURITY,
  severity: AuditSeverity.LOW, // Should be CRITICAL
  description: 'Security breach detected'
});
```

### 4. Handle Errors Gracefully

```typescript
// ✅ Good - Handle errors gracefully
try {
  await writeAuditLog(auditData);
} catch (error) {
  console.error('Audit logging failed:', error);
  // Don't throw - audit failure shouldn't break the main flow
}

// ❌ Bad - Let audit errors break the main flow
await writeAuditLog(auditData); // This could throw and break your app
```

### 5. Use Convenience Functions

```typescript
// ✅ Good - Use convenience functions
await auditUserCreated(userId, userData);

// ❌ Bad - Manual audit logging
await writeAuditLog({
  action: AuditAction.USER_CREATED,
  entityType: AuditEntityType.USER,
  entityId: userId,
  newValues: userData
});
```

## Integration Examples

### Express.js Middleware

```typescript
import { auditMiddleware } from '@/lib/audit/audit-middleware';

app.use(auditMiddleware);
```

### Next.js API Routes

```typescript
import { auditApiCall } from '@/lib/audit/audit-middleware';

export async function POST(req: Request) {
  await auditApiCall(req, AuditAction.USER_CREATED, AuditEntityType.USER);
  // Your API logic here
}
```

### React Components

```typescript
import { auditUserAction } from '@/lib/audit/audit-middleware';

const handleUserUpdate = async (userId: string, newData: any) => {
  await auditUserAction(
    userId,
    AuditAction.USER_UPDATED,
    AuditEntityType.USER,
    userId,
    oldData,
    newData
  );
  // Your update logic here
};
```

## Monitoring and Alerts

The audit system automatically logs critical events to the console and can be extended to send alerts:

```typescript
// In audit-logger.ts, critical events are automatically logged
if (severity === AuditSeverity.CRITICAL) {
  console.error('🚨 CRITICAL AUDIT EVENT:', {
    action,
    entityType,
    entityId,
    userId,
    timestamp: new Date().toISOString()
  });
  // Add your alerting logic here (Slack, email, etc.)
}
```

## Performance Considerations

1. **Async Operations**: All audit functions are async and won't block your main application flow
2. **Error Handling**: Audit failures won't break your application
3. **Database Indexes**: Proper indexing for fast queries
4. **Batch Operations**: Use batch operations for multiple audit logs
5. **Development Mode**: Console logging only in development mode

## Troubleshooting

### Common Issues

1. **Audit logs not appearing**: Check if the database connection is working
2. **Performance issues**: Check database indexes and query patterns
3. **Missing data**: Ensure you're passing the correct parameters
4. **Type errors**: Make sure you're using the correct enum values

### Debug Mode

Enable debug mode by setting `NODE_ENV=development` to see console logs:

```bash
NODE_ENV=development npm run dev
```

## Contributing

When adding new audit actions or entity types:

1. Add the new action to `AuditAction` enum
2. Add the new entity type to `AuditEntityType` enum
3. Update the severity mapping in `getSeverityForAction()`
4. Add convenience functions if needed
5. Update this documentation

## License

This audit logging system is part of your application and follows the same license terms.
