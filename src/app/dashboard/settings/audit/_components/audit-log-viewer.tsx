'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { getAuditLogs } from '@/lib/actions/audit.actions';
import {
  AuditAction,
  AuditEntityType,
  AuditSeverity
} from '@/lib/audit/audit-logger';
import { format } from 'date-fns';
import {
  Activity,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Info,
  Loader2,
  Search,
  Shield
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { AuditLogDetails } from './audit-log-details';

interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId?: string;
  oldValues?: any;
  newValues?: any;
  description?: string;
  severity: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    username: string;
    email: string;
    role: string;
  };
}

interface AuditLogViewerProps {
  userId?: string;
}

export function AuditLogViewer({ userId }: AuditLogViewerProps) {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [entityTypeFilter, setEntityTypeFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchAuditLogs = async () => {
    setIsLoading(true);
    try {
      const result = await getAuditLogs({
        page: currentPage,
        limit: 20,
        action:
          actionFilter !== 'all' ? (actionFilter as AuditAction) : undefined,
        entityType:
          entityTypeFilter !== 'all'
            ? (entityTypeFilter as AuditEntityType)
            : undefined,
        severity:
          severityFilter !== 'all'
            ? (severityFilter as AuditSeverity)
            : undefined,
        userId,
        search: searchTerm || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined
      });

      if (result.success) {
        setAuditLogs(result.auditLogs as AuditLog[]);
        setTotalPages(result.totalPages);
        setTotal(result.total);
      }
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [
    currentPage,
    searchTerm,
    actionFilter,
    entityTypeFilter,
    severityFilter,
    startDate,
    endDate
  ]);

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <AlertTriangle className='h-4 w-4 text-red-600' />;
      case 'HIGH':
        return <Shield className='h-4 w-4 text-orange-600' />;
      case 'MEDIUM':
        return <Info className='h-4 w-4 text-yellow-600' />;
      default:
        return <Activity className='h-4 w-4 text-gray-600' />;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <Badge variant='destructive'>Critical</Badge>;
      case 'HIGH':
        return (
          <Badge variant='secondary' className='bg-orange-100 text-orange-800'>
            High
          </Badge>
        );
      case 'MEDIUM':
        return (
          <Badge variant='secondary' className='bg-yellow-100 text-yellow-800'>
            Medium
          </Badge>
        );
      default:
        return <Badge variant='outline'>Low</Badge>;
    }
  };

  const getActionColor = (action: string) => {
    if (action.includes('DELETE') || action.includes('DELETED'))
      return 'text-red-600';
    if (action.includes('CREATE') || action.includes('CREATED'))
      return 'text-green-600';
    if (action.includes('UPDATE') || action.includes('UPDATED'))
      return 'text-blue-600';
    if (action.includes('LOGIN') || action.includes('LOGOUT'))
      return 'text-purple-600';
    return 'text-gray-600';
  };

  return (
    <div className='space-y-6'>
      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Filter className='h-5 w-5' />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
            <div>
              <label className='mb-2 block text-sm font-medium'>Search</label>
              <div className='relative'>
                <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
                <Input
                  placeholder='Search logs...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='pl-10'
                />
              </div>
            </div>

            <div>
              <label className='mb-2 block text-sm font-medium'>Action</label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Actions</SelectItem>
                  <SelectItem value={AuditAction.USER_CREATED}>
                    User Created
                  </SelectItem>
                  <SelectItem value={AuditAction.USER_UPDATED}>
                    User Updated
                  </SelectItem>
                  <SelectItem value={AuditAction.USER_DELETED}>
                    User Deleted
                  </SelectItem>
                  <SelectItem value={AuditAction.WALLET_BALANCE_ADJUSTED}>
                    Balance Adjusted
                  </SelectItem>
                  <SelectItem value={AuditAction.WALLET_FROZEN}>
                    Wallet Frozen
                  </SelectItem>
                  <SelectItem value={AuditAction.AGENT_CREATED}>
                    Agent Created
                  </SelectItem>
                  <SelectItem value={AuditAction.AGENT_UPDATED}>
                    Agent Updated
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className='mb-2 block text-sm font-medium'>
                Entity Type
              </label>
              <Select
                value={entityTypeFilter}
                onValueChange={setEntityTypeFilter}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Types</SelectItem>
                  <SelectItem value={AuditEntityType.USER}>User</SelectItem>
                  <SelectItem value={AuditEntityType.AGENT}>Agent</SelectItem>
                  <SelectItem value={AuditEntityType.AGENT_WALLET}>
                    Agent Wallet
                  </SelectItem>
                  <SelectItem value={AuditEntityType.TRANSACTION}>
                    Transaction
                  </SelectItem>
                  <SelectItem value={AuditEntityType.WITHDRAWAL}>
                    Withdrawal
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className='mb-2 block text-sm font-medium'>Severity</label>
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Severities</SelectItem>
                  <SelectItem value={AuditSeverity.CRITICAL}>
                    Critical
                  </SelectItem>
                  <SelectItem value={AuditSeverity.HIGH}>High</SelectItem>
                  <SelectItem value={AuditSeverity.MEDIUM}>Medium</SelectItem>
                  <SelectItem value={AuditSeverity.LOW}>Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-2'>
            <div>
              <label className='mb-2 block text-sm font-medium'>
                Start Date
              </label>
              <Input
                type='date'
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <label className='mb-2 block text-sm font-medium'>End Date</label>
              <Input
                type='date'
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Audit Logs List */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center justify-between'>
            <span>Audit Logs ({total})</span>
            <Button
              variant='outline'
              size='sm'
              onClick={fetchAuditLogs}
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : (
                'Refresh'
              )}
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className='flex items-center justify-center py-8'>
              <Loader2 className='mr-2 h-6 w-6 animate-spin' />
              <span>Loading audit logs...</span>
            </div>
          ) : auditLogs.length === 0 ? (
            <div className='py-8 text-center text-gray-500'>
              <Activity className='mx-auto mb-4 h-12 w-12 text-gray-300' />
              <p>No audit logs found</p>
            </div>
          ) : (
            <div className='space-y-3'>
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className='cursor-pointer rounded-lg border p-4 transition-colors hover:bg-gray-50'
                  onClick={() => setSelectedLog(log)}
                >
                  <div className='flex items-start justify-between'>
                    <div className='flex-1'>
                      <div className='mb-2 flex items-center gap-3'>
                        {getSeverityIcon(log.severity)}
                        <span
                          className={`font-medium ${getActionColor(log.action)}`}
                        >
                          {log.action.replace(/_/g, ' ')}
                        </span>
                        <span className='text-sm text-gray-500'>
                          {log.entityType}
                        </span>
                        {log.entityId && (
                          <span className='text-xs text-gray-400'>
                            ID: {log.entityId}
                          </span>
                        )}
                      </div>

                      {log.description && (
                        <p className='mb-2 text-sm text-gray-600'>
                          {log.description}
                        </p>
                      )}

                      <div className='flex items-center gap-4 text-sm text-gray-500'>
                        {log.user && (
                          <span>
                            User: {log.user.name} ({log.user.role})
                          </span>
                        )}
                        <span>
                          {format(
                            new Date(log.createdAt),
                            'MMM dd, yyyy HH:mm:ss'
                          )}
                        </span>
                        {log.ipAddress && <span>IP: {log.ipAddress}</span>}
                      </div>
                    </div>

                    <div className='flex items-center gap-2'>
                      {getSeverityBadge(log.severity)}
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedLog(log);
                        }}
                      >
                        <Eye className='mr-1 h-4 w-4' />
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className='mt-6 flex items-center justify-between'>
              <div className='text-sm text-gray-500'>
                Page {currentPage} of {totalPages}
              </div>
              <div className='flex gap-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className='h-4 w-4' />
                  Previous
                </Button>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                  }
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight className='h-4 w-4' />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Audit Log Details Modal */}
      {selectedLog && (
        <AuditLogDetails
          auditLog={selectedLog}
          onClose={() => setSelectedLog(null)}
        />
      )}
    </div>
  );
}
