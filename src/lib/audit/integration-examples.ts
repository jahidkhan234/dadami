/**
 * Integration Examples for Audit System
 *
 * This file shows how to integrate the audit system into your existing
 * API routes and business logic.
 */

import {
  AuditAction,
  auditAgentCreated,
  AuditEntityType,
  AuditSeverity,
  auditTransactionCreated,
  auditUserCreated,
  auditUserLogin,
  auditUserUpdated,
  auditWithdrawalRequested,
  writeAuditLog
} from './audit-logger';

// ========================================
// API ROUTE INTEGRATION EXAMPLES
// ========================================

/**
 * Example: User Registration API Route
 * File: src/app/api/auth/register/route.ts
 */
export async function userRegistrationExample(req: Request) {
  try {
    const userData = await req.json();

    // Your user creation logic here
    const newUser = {
      id: 'user_' + Date.now(),
      name: userData.name,
      email: userData.email,
      username: userData.username,
      role: 'USER'
    };

    // Audit the user creation
    await auditUserCreated(newUser.id, {
      name: newUser.name,
      email: newUser.email,
      username: newUser.username,
      role: newUser.role
    });

    return Response.json({ success: true, user: newUser });
  } catch (error) {
    // Audit the error
    await writeAuditLog({
      action: AuditAction.SYSTEM_MAINTENANCE,
      entityType: AuditEntityType.SYSTEM,
      severity: AuditSeverity.HIGH,
      description: 'User registration failed',
      metadata: {
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoint: '/api/auth/register'
      }
    });

    return Response.json({ error: 'Registration failed' }, { status: 500 });
  }
}

/**
 * Example: User Login API Route
 * File: src/app/api/auth/login/route.ts
 */
export async function userLoginExample(req: Request) {
  try {
    const { email, password } = await req.json();

    // Your login logic here
    const user = await authenticateUser(email, password);

    if (user) {
      // Audit successful login
      await auditUserLogin(user.id, true);
      return Response.json({ success: true, user });
    } else {
      // Audit failed login
      await auditUserLogin('unknown', false);
      return Response.json({ error: 'Invalid credentials' }, { status: 401 });
    }
  } catch (error) {
    // Audit login error
    await writeAuditLog({
      action: AuditAction.USER_LOGIN_FAILED,
      entityType: AuditEntityType.AUTH,
      severity: AuditSeverity.MEDIUM,
      description: 'Login process failed',
      metadata: {
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoint: '/api/auth/login'
      }
    });

    return Response.json({ error: 'Login failed' }, { status: 500 });
  }
}

/**
 * Example: Transaction Creation API Route
 * File: src/app/api/transactions/route.ts
 */
export async function createTransactionExample(req: Request) {
  try {
    const transactionData = await req.json();

    // Your transaction creation logic here
    const transaction = {
      id: 'txn_' + Date.now(),
      type: transactionData.type,
      amount: transactionData.amount,
      currency: transactionData.currency,
      userId: transactionData.userId,
      status: 'PENDING'
    };

    // Audit the transaction creation
    await auditTransactionCreated(transaction.id, {
      type: transaction.type,
      amount: transaction.amount,
      currency: transaction.currency,
      userId: transaction.userId,
      status: transaction.status
    });

    return Response.json({ success: true, transaction });
  } catch (error) {
    // Audit the error
    await writeAuditLog({
      action: AuditAction.SYSTEM_MAINTENANCE,
      entityType: AuditEntityType.SYSTEM,
      severity: AuditSeverity.HIGH,
      description: 'Transaction creation failed',
      metadata: {
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoint: '/api/transactions'
      }
    });

    return Response.json(
      { error: 'Transaction creation failed' },
      { status: 500 }
    );
  }
}

/**
 * Example: Withdrawal Request API Route
 * File: src/app/api/withdrawals/route.ts
 */
export async function createWithdrawalExample(req: Request) {
  try {
    const withdrawalData = await req.json();

    // Your withdrawal creation logic here
    const withdrawal = {
      id: 'withdrawal_' + Date.now(),
      amount: withdrawalData.amount,
      userId: withdrawalData.userId,
      accountNumber: withdrawalData.accountNumber,
      status: 'PENDING'
    };

    // Audit the withdrawal request
    await auditWithdrawalRequested(withdrawal.id, {
      amount: withdrawal.amount,
      userId: withdrawal.userId,
      accountNumber: withdrawal.accountNumber,
      status: withdrawal.status
    });

    return Response.json({ success: true, withdrawal });
  } catch (error) {
    // Audit the error
    await writeAuditLog({
      action: AuditAction.SYSTEM_MAINTENANCE,
      entityType: AuditEntityType.SYSTEM,
      severity: AuditSeverity.HIGH,
      description: 'Withdrawal request failed',
      metadata: {
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoint: '/api/withdrawals'
      }
    });

    return Response.json(
      { error: 'Withdrawal request failed' },
      { status: 500 }
    );
  }
}

/**
 * Example: Agent Creation API Route
 * File: src/app/api/agents/route.ts
 */
export async function createAgentExample(req: Request) {
  try {
    const agentData = await req.json();

    // Your agent creation logic here
    const agent = {
      id: 'agent_' + Date.now(),
      userId: agentData.userId,
      fullName: agentData.fullName,
      dailyMaxAmount: agentData.dailyMaxAmount,
      isActive: false
    };

    // Audit the agent creation
    await auditAgentCreated(agent.id, {
      userId: agent.userId,
      fullName: agent.fullName,
      dailyMaxAmount: agent.dailyMaxAmount,
      isActive: agent.isActive
    });

    return Response.json({ success: true, agent });
  } catch (error) {
    // Audit the error
    await writeAuditLog({
      action: AuditAction.SYSTEM_MAINTENANCE,
      entityType: AuditEntityType.SYSTEM,
      severity: AuditSeverity.HIGH,
      description: 'Agent creation failed',
      metadata: {
        error: error instanceof Error ? error.message : 'Unknown error',
        endpoint: '/api/agents'
      }
    });

    return Response.json({ error: 'Agent creation failed' }, { status: 500 });
  }
}

// ========================================
// BUSINESS LOGIC INTEGRATION EXAMPLES
// ========================================

/**
 * Example: User Service with Audit
 * File: src/lib/services/user.service.ts
 */
export class UserService {
  async createUser(userData: any) {
    try {
      // Your user creation logic here
      const user = await this.saveUser(userData);

      // Audit the user creation
      await auditUserCreated(user.id, {
        name: user.name,
        email: user.email,
        username: user.username,
        role: user.role
      });

      return user;
    } catch (error) {
      // Audit the error
      await writeAuditLog({
        action: AuditAction.SYSTEM_MAINTENANCE,
        entityType: AuditEntityType.SYSTEM,
        severity: AuditSeverity.HIGH,
        description: 'User creation failed in service',
        metadata: {
          error: error instanceof Error ? error.message : 'Unknown error',
          service: 'UserService',
          method: 'createUser'
        }
      });

      throw error;
    }
  }

  async updateUser(userId: string, oldData: any, newData: any) {
    try {
      // Your user update logic here
      const user = await this.saveUser({ ...oldData, ...newData });

      // Audit the user update
      await auditUserUpdated(userId, oldData, newData);

      return user;
    } catch (error) {
      // Audit the error
      await writeAuditLog({
        action: AuditAction.SYSTEM_MAINTENANCE,
        entityType: AuditEntityType.SYSTEM,
        severity: AuditSeverity.HIGH,
        description: 'User update failed in service',
        metadata: {
          error: error instanceof Error ? error.message : 'Unknown error',
          service: 'UserService',
          method: 'updateUser',
          userId
        }
      });

      throw error;
    }
  }

  private async saveUser(userData: any) {
    // Your database save logic here
    return userData;
  }
}

/**
 * Example: Transaction Service with Audit
 * File: src/lib/services/transaction.service.ts
 */
export class TransactionService {
  async createTransaction(transactionData: any) {
    try {
      // Your transaction creation logic here
      const transaction = await this.saveTransaction(transactionData);

      // Audit the transaction creation
      await auditTransactionCreated(transaction.id, {
        type: transaction.type,
        amount: transaction.amount,
        currency: transaction.currency,
        userId: transaction.userId,
        status: transaction.status
      });

      return transaction;
    } catch (error) {
      // Audit the error
      await writeAuditLog({
        action: AuditAction.SYSTEM_MAINTENANCE,
        entityType: AuditEntityType.SYSTEM,
        severity: AuditSeverity.HIGH,
        description: 'Transaction creation failed in service',
        metadata: {
          error: error instanceof Error ? error.message : 'Unknown error',
          service: 'TransactionService',
          method: 'createTransaction'
        }
      });

      throw error;
    }
  }

  private async saveTransaction(transactionData: any) {
    // Your database save logic here
    return transactionData;
  }
}

// ========================================
// MIDDLEWARE INTEGRATION EXAMPLES
// ========================================

/**
 * Example: Express.js Middleware
 * File: src/middleware/audit.middleware.ts
 */
export function auditMiddleware(req: any, res: any, next: any) {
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

/**
 * Example: Next.js Middleware
 * File: src/middleware.ts
 */
import { NextRequest, NextResponse } from 'next/server';

export async function middleware(req: NextRequest) {
  const startTime = Date.now();

  try {
    const response = NextResponse.next();

    // Audit the request
    await writeAuditLog({
      action: AuditAction.ADMIN_ACTION,
      entityType: AuditEntityType.SYSTEM,
      description: `${req.method} ${req.nextUrl.pathname}`,
      metadata: {
        method: req.method,
        path: req.nextUrl.pathname,
        userAgent: req.headers.get('user-agent'),
        ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip')
      }
    });

    return response;
  } catch (error) {
    console.error('Audit middleware error:', error);
    return NextResponse.next();
  }
}

// ========================================
// ERROR HANDLING INTEGRATION EXAMPLES
// ========================================

/**
 * Example: Global Error Handler
 * File: src/lib/error-handler.ts
 */
export async function handleError(error: Error, context: any) {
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

/**
 * Example: Security Error Handler
 * File: src/lib/security-handler.ts
 */
export async function handleSecurityError(error: Error, context: any) {
  // Log the security error
  console.error('Security error occurred:', error);

  // Audit the security error
  await writeAuditLog({
    action: AuditAction.SECURITY_BREACH,
    entityType: AuditEntityType.SECURITY,
    severity: AuditSeverity.CRITICAL,
    description: `Security error: ${error.message}`,
    metadata: {
      error: error.message,
      stack: error.stack,
      context,
      timestamp: new Date().toISOString()
    }
  });
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Mock function for user authentication
 */
async function authenticateUser(email: string, password: string) {
  // Your authentication logic here
  if (email === 'test@example.com' && password === 'password') {
    return { id: 'user_123', email, name: 'Test User' };
  }
  return null;
}

/**
 * Mock function for user creation
 */
async function createUser(userData: any) {
  // Your user creation logic here
  return {
    id: 'user_' + Date.now(),
    ...userData,
    createdAt: new Date()
  };
}

/**
 * Mock function for transaction creation
 */
async function createTransaction(transactionData: any) {
  // Your transaction creation logic here
  return {
    id: 'txn_' + Date.now(),
    ...transactionData,
    createdAt: new Date()
  };
}
