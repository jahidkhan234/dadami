'use server';

import { auth } from 'auth';
import {
  AuditAction,
  AuditEntityType,
  AuditSeverity
} from '../audit/audit-logger';
import { prisma } from '../db';

// Get audit logs with pagination and filters
export async function getAuditLogs(params?: {
  page?: number;
  limit?: number;
  action?: AuditAction;
  entityType?: AuditEntityType;
  severity?: AuditSeverity;
  userId?: string;
  search?: string;
  startDate?: string;
  endDate?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};

    if (params?.action) {
      where.action = params.action;
    }

    if (params?.entityType) {
      where.entityType = params.entityType;
    }

    if (params?.severity) {
      where.severity = params.severity;
    }

    if (params?.userId) {
      where.userId = params.userId;
    }

    if (params?.search) {
      where.OR = [
        { action: { contains: params.search, mode: 'insensitive' } },
        { entityType: { contains: params.search, mode: 'insensitive' } },
        { entityId: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } }
      ];
    }

    if (params?.startDate || params?.endDate) {
      where.createdAt = {};
      if (params.startDate) {
        where.createdAt.gte = new Date(params.startDate);
      }
      if (params.endDate) {
        where.createdAt.lte = new Date(params.endDate);
      }
    }

    const [auditLogs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              email: true,
              role: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.auditLog.count({ where })
    ]);

    return {
      success: true,
      auditLogs: auditLogs.map((log) => ({
        ...log,
        oldValues: log.oldValues
          ? typeof log.oldValues === 'string'
            ? JSON.parse(log.oldValues)
            : log.oldValues
          : null,
        newValues: log.newValues
          ? typeof log.newValues === 'string'
            ? JSON.parse(log.newValues)
            : log.newValues
          : null
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Get audit logs error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch audit logs',
      auditLogs: [],
      total: 0,
      page: 1,
      limit: 20,
      totalPages: 0
    };
  }
}

// Get audit log by ID
export async function getAuditLogById(id: string) {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const auditLog = await prisma.auditLog.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            role: true
          }
        }
      }
    });

    if (!auditLog) {
      return { success: false, error: 'Audit log not found' };
    }

    return {
      success: true,
      auditLog: {
        ...auditLog,
        oldValues: auditLog.oldValues
          ? typeof auditLog.oldValues === 'string'
            ? JSON.parse(auditLog.oldValues)
            : auditLog.oldValues
          : null,
        newValues: auditLog.newValues
          ? typeof auditLog.newValues === 'string'
            ? JSON.parse(auditLog.newValues)
            : auditLog.newValues
          : null
      }
    };
  } catch (error) {
    console.error('Get audit log by ID error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch audit log'
    };
  }
}

// Get audit statistics
export async function getAuditStats() {
  try {
    const session = await auth();
    if (!session?.user) {
      throw new Error('Unauthorized');
    }

    const [
      totalLogs,
      criticalLogs,
      highSeverityLogs,
      recentLogs,
      topActions,
      topUsers
    ] = await Promise.all([
      // Total logs
      prisma.auditLog.count(),

      // Critical logs (last 24 hours)
      prisma.auditLog.count({
        where: {
          severity: AuditSeverity.CRITICAL,
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      }),

      // High severity logs (last 7 days)
      prisma.auditLog.count({
        where: {
          severity: AuditSeverity.HIGH,
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      }),

      // Recent logs (last 24 hours)
      prisma.auditLog.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      }),

      // Top actions
      prisma.auditLog.groupBy({
        by: ['action'],
        _count: { action: true },
        orderBy: { _count: { action: 'desc' } },
        take: 5
      }),

      // Top users
      prisma.auditLog.groupBy({
        by: ['userId'],
        _count: { userId: true },
        orderBy: { _count: { userId: 'desc' } },
        take: 5
      })
    ]);

    return {
      success: true,
      stats: {
        totalLogs,
        criticalLogs,
        highSeverityLogs,
        recentLogs,
        topActions,
        topUsers
      }
    };
  } catch (error) {
    console.error('Get audit stats error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to fetch audit statistics',
      stats: {
        totalLogs: 0,
        criticalLogs: 0,
        highSeverityLogs: 0,
        recentLogs: 0,
        topActions: [],
        topUsers: []
      }
    };
  }
}
