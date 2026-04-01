import { NextRequest, NextResponse } from 'next/server';
import {
  AuditAction,
  AuditEntityType,
  AuditSeverity,
  writeAuditLog
} from './audit-logger';

// Middleware to automatically log API requests
export function auditMiddleware(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const startTime = Date.now();
    const method = req.method;
    const url = req.url;
    const pathname = new URL(url).pathname;

    // Skip audit for certain paths
    const skipPaths = [
      '/api/health',
      '/api/audit',
      '/_next',
      '/favicon.ico',
      '/api/auth/session'
    ];

    const shouldSkip = skipPaths.some((path) => pathname.startsWith(path));

    if (shouldSkip) {
      return handler(req);
    }

    let response: NextResponse;
    let error: Error | null = null;

    try {
      response = await handler(req);
    } catch (err) {
      error = err as Error;
      throw err;
    } finally {
      const duration = Date.now() - startTime;
      const statusCode = response?.status || 500;

      // Determine audit action based on method and status
      let action: AuditAction;
      let severity: AuditSeverity = AuditSeverity.LOW;

      if (error || statusCode >= 500) {
        action = AuditAction.SYSTEM_MAINTENANCE;
        severity = AuditSeverity.HIGH;
      } else if (statusCode >= 400) {
        action = AuditAction.PERMISSION_DENIED;
        severity = AuditSeverity.MEDIUM;
      } else {
        switch (method) {
          case 'POST':
            action = AuditAction.ADMIN_ACTION;
            break;
          case 'PUT':
          case 'PATCH':
            action = AuditAction.ADMIN_ACTION;
            break;
          case 'DELETE':
            action = AuditAction.ADMIN_ACTION;
            severity = AuditSeverity.HIGH;
            break;
          default:
            action = AuditAction.ADMIN_ACTION;
        }
      }

      // Log the API call
      await writeAuditLog({
        action,
        entityType: AuditEntityType.SYSTEM,
        severity,
        description: `${method} ${pathname} - ${statusCode} (${duration}ms)`,
        metadata: {
          method,
          pathname,
          statusCode,
          duration,
          userAgent: req.headers.get('user-agent'),
          ip: req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip')
        }
      });
    }

    return response;
  };
}

// Helper function to audit specific API endpoints
export async function auditApiCall(
  req: NextRequest,
  action: AuditAction,
  entityType: AuditEntityType,
  entityId?: string,
  data?: Record<string, any>
): Promise<void> {
  const userId = req.headers.get('x-user-id');
  const ipAddress =
    req.headers.get('x-forwarded-for') ||
    req.headers.get('x-real-ip') ||
    undefined;
  const userAgent = req.headers.get('user-agent') || undefined;

  await writeAuditLog({
    action,
    entityType,
    entityId,
    userId: userId || undefined,
    ipAddress: ipAddress || undefined,
    userAgent,
    newValues: data,
    description: `${action} on ${entityType}${entityId ? ` (${entityId})` : ''}`
  });
}

// Helper function to audit user actions
export async function auditUserAction(
  userId: string,
  action: AuditAction,
  entityType: AuditEntityType,
  entityId?: string,
  oldData?: Record<string, any>,
  newData?: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action,
    entityType,
    entityId,
    userId,
    oldValues: oldData,
    newValues: newData,
    description: `User ${userId} performed ${action} on ${entityType}${entityId ? ` (${entityId})` : ''}`
  });
}

// Helper function to audit admin actions
export async function auditAdminAction(
  adminId: string,
  action: AuditAction,
  entityType: AuditEntityType,
  entityId?: string,
  oldData?: Record<string, any>,
  newData?: Record<string, any>,
  description?: string
): Promise<void> {
  await writeAuditLog({
    action,
    entityType,
    entityId,
    userId: adminId,
    oldValues: oldData,
    newValues: newData,
    severity: AuditSeverity.HIGH,
    description:
      description ||
      `Admin ${adminId} performed ${action} on ${entityType}${entityId ? ` (${entityId})` : ''}`
  });
}

// Helper function to audit financial transactions
export async function auditFinancialAction(
  action: AuditAction,
  entityType: AuditEntityType,
  entityId: string,
  amount?: number,
  currency?: string,
  userId?: string,
  metadata?: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action,
    entityType,
    entityId,
    userId,
    newValues: {
      amount,
      currency,
      ...metadata
    },
    severity: AuditSeverity.HIGH,
    description: `Financial action: ${action} - ${amount} ${currency}`
  });
}

// Helper function to audit security events
export async function auditSecurityEvent(
  action: AuditAction,
  description: string,
  userId?: string,
  metadata?: Record<string, any>
): Promise<void> {
  await writeAuditLog({
    action,
    entityType: AuditEntityType.SECURITY,
    userId,
    severity: AuditSeverity.CRITICAL,
    description,
    metadata
  });
}
