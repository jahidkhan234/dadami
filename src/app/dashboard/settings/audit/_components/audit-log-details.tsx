'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import {
  Activity,
  AlertTriangle,
  Calendar,
  Globe,
  Info,
  Key,
  Monitor,
  Shield,
  User,
  X
} from 'lucide-react';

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

interface AuditLogDetailsProps {
  auditLog: AuditLog;
  onClose: () => void;
}

export function AuditLogDetails({ auditLog, onClose }: AuditLogDetailsProps) {
  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return <AlertTriangle className='h-5 w-5 text-red-600' />;
      case 'HIGH':
        return <Shield className='h-5 w-5 text-orange-600' />;
      case 'MEDIUM':
        return <Info className='h-5 w-5 text-yellow-600' />;
      default:
        return <Activity className='h-5 w-5 text-gray-600' />;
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

  const formatJsonValue = (value: any) => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4 backdrop-blur-sm'>
      <div className='max-h-[95vh] w-full max-w-5xl overflow-hidden rounded-xl bg-white shadow-2xl'>
        {/* Header */}
        <div className='border-b bg-gradient-to-r from-gray-50 to-white p-6'>
          <div className='flex items-start justify-between'>
            <div className='flex items-start gap-4'>
              <div className='rounded-full bg-gray-100 p-3'>
                {getSeverityIcon(auditLog.severity)}
              </div>
              <div className='flex-1'>
                <div className='mb-2 flex items-center gap-3'>
                  <h2 className='text-2xl font-bold text-gray-900'>
                    {auditLog.action.replace(/_/g, ' ')}
                  </h2>
                  {getSeverityBadge(auditLog.severity)}
                </div>
                <div className='flex items-center gap-4 text-sm text-gray-600'>
                  <span className='flex items-center gap-1'>
                    <Activity className='h-4 w-4' />
                    {auditLog.entityType}
                  </span>
                  {auditLog.entityId && (
                    <span className='flex items-center gap-1'>
                      <Key className='h-4 w-4' />
                      ID: {auditLog.entityId}
                    </span>
                  )}
                  <span className='flex items-center gap-1'>
                    <Calendar className='h-4 w-4' />
                    {format(
                      new Date(auditLog.createdAt),
                      'MMM dd, yyyy HH:mm:ss'
                    )}
                  </span>
                </div>
                {auditLog.description && (
                  <p className='mt-3 text-gray-700'>{auditLog.description}</p>
                )}
              </div>
            </div>
            <Button
              variant='ghost'
              size='icon'
              onClick={onClose}
              className='rounded-full p-2 hover:bg-gray-100'
            >
              <X className='h-4 w-4' />
            </Button>
          </div>
        </div>

        <ScrollArea className='h-[calc(95vh-140px)]'>
          <div className='space-y-6 p-6'>
            {/* Overview Cards */}
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
              <Card className='border-l-4 border-l-blue-500'>
                <CardContent className='p-4'>
                  <div className='flex items-center gap-3'>
                    <div className='rounded-full bg-blue-100 p-2'>
                      <Key className='h-4 w-4 text-blue-600' />
                    </div>
                    <div>
                      <p className='text-xs font-medium text-gray-500'>
                        Action
                      </p>
                      <p className='text-sm font-semibold'>{auditLog.action}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className='border-l-4 border-l-green-500'>
                <CardContent className='p-4'>
                  <div className='flex items-center gap-3'>
                    <div className='rounded-full bg-green-100 p-2'>
                      <Activity className='h-4 w-4 text-green-600' />
                    </div>
                    <div>
                      <p className='text-xs font-medium text-gray-500'>
                        Entity Type
                      </p>
                      <p className='text-sm font-semibold'>
                        {auditLog.entityType}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className='border-l-4 border-l-purple-500'>
                <CardContent className='p-4'>
                  <div className='flex items-center gap-3'>
                    <div className='rounded-full bg-purple-100 p-2'>
                      <Calendar className='h-4 w-4 text-purple-600' />
                    </div>
                    <div>
                      <p className='text-xs font-medium text-gray-500'>Date</p>
                      <p className='text-sm font-semibold'>
                        {format(new Date(auditLog.createdAt), 'MMM dd, HH:mm')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* User Information */}
            {auditLog.user && (
              <Card className='border border-gray-200'>
                <CardHeader className='bg-gray-50'>
                  <CardTitle className='flex items-center gap-2 text-lg'>
                    <div className='rounded-full bg-blue-100 p-2'>
                      <User className='h-5 w-5 text-blue-600' />
                    </div>
                    User Information
                  </CardTitle>
                </CardHeader>
                <CardContent className='p-6'>
                  <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                    <div className='space-y-4'>
                      <div className='flex items-center gap-3'>
                        <div className='h-2 w-2 rounded-full bg-blue-500'></div>
                        <div>
                          <p className='text-xs font-medium text-gray-500'>
                            Full Name
                          </p>
                          <p className='text-sm font-semibold'>
                            {auditLog.user.name}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center gap-3'>
                        <div className='h-2 w-2 rounded-full bg-green-500'></div>
                        <div>
                          <p className='text-xs font-medium text-gray-500'>
                            Username
                          </p>
                          <p className='text-sm font-semibold'>
                            @{auditLog.user.username}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className='space-y-4'>
                      <div className='flex items-center gap-3'>
                        <div className='h-2 w-2 rounded-full bg-purple-500'></div>
                        <div>
                          <p className='text-xs font-medium text-gray-500'>
                            Email
                          </p>
                          <p className='text-sm font-semibold'>
                            {auditLog.user.email}
                          </p>
                        </div>
                      </div>
                      <div className='flex items-center gap-3'>
                        <div className='h-2 w-2 rounded-full bg-orange-500'></div>
                        <div>
                          <p className='text-xs font-medium text-gray-500'>
                            Role
                          </p>
                          <Badge variant='secondary' className='mt-1'>
                            {auditLog.user.role}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Technical Information */}
            <Card className='border border-gray-200'>
              <CardHeader className='bg-gray-50'>
                <CardTitle className='flex items-center gap-2 text-lg'>
                  <div className='rounded-full bg-gray-100 p-2'>
                    <Monitor className='h-5 w-5 text-gray-600' />
                  </div>
                  Technical Information
                </CardTitle>
              </CardHeader>
              <CardContent className='p-6'>
                <div className='space-y-6'>
                  {auditLog.ipAddress && (
                    <div className='flex items-start gap-4'>
                      <div className='mt-1 rounded-full bg-blue-100 p-2'>
                        <Globe className='h-4 w-4 text-blue-600' />
                      </div>
                      <div className='flex-1'>
                        <p className='mb-1 text-xs font-medium text-gray-500'>
                          IP Address
                        </p>
                        <p className='rounded border bg-gray-100 px-3 py-2 font-mono text-sm'>
                          {auditLog.ipAddress}
                        </p>
                      </div>
                    </div>
                  )}

                  {auditLog.userAgent && (
                    <div className='flex items-start gap-4'>
                      <div className='mt-1 rounded-full bg-green-100 p-2'>
                        <Monitor className='h-4 w-4 text-green-600' />
                      </div>
                      <div className='flex-1'>
                        <p className='mb-1 text-xs font-medium text-gray-500'>
                          User Agent
                        </p>
                        <p className='rounded border bg-gray-100 px-3 py-2 font-mono text-xs break-all'>
                          {auditLog.userAgent}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Data Changes */}
            {(auditLog.oldValues || auditLog.newValues) && (
              <div className='space-y-6'>
                <div className='mb-4 flex items-center gap-2'>
                  <div className='h-6 w-1 rounded bg-gradient-to-b from-red-500 to-green-500'></div>
                  <h3 className='text-lg font-semibold'>Data Changes</h3>
                </div>

                <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
                  {/* Old Values */}
                  {auditLog.oldValues && (
                    <Card className='border-l-4 border-l-red-500'>
                      <CardHeader className='bg-red-50'>
                        <CardTitle className='flex items-center gap-2 text-lg text-red-700'>
                          <div className='rounded-full bg-red-100 p-1'>
                            <X className='h-4 w-4 text-red-600' />
                          </div>
                          Previous Values
                        </CardTitle>
                      </CardHeader>
                      <CardContent className='p-4'>
                        <ScrollArea className='h-48'>
                          <pre className='rounded border bg-red-50 p-3 font-mono text-xs'>
                            {formatJsonValue(auditLog.oldValues)}
                          </pre>
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  )}

                  {/* New Values */}
                  {auditLog.newValues && (
                    <Card className='border-l-4 border-l-green-500'>
                      <CardHeader className='bg-green-50'>
                        <CardTitle className='flex items-center gap-2 text-lg text-green-700'>
                          <div className='rounded-full bg-green-100 p-1'>
                            <Activity className='h-4 w-4 text-green-600' />
                          </div>
                          New Values
                        </CardTitle>
                      </CardHeader>
                      <CardContent className='p-4'>
                        <ScrollArea className='h-48'>
                          <pre className='rounded border bg-green-50 p-3 font-mono text-xs'>
                            {formatJsonValue(auditLog.newValues)}
                          </pre>
                        </ScrollArea>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            )}

            {/* Raw Data */}
            <Card className='border border-gray-200'>
              <CardHeader className='bg-gray-50'>
                <CardTitle className='flex items-center gap-2 text-lg'>
                  <div className='rounded-full bg-gray-100 p-2'>
                    <Key className='h-5 w-5 text-gray-600' />
                  </div>
                  Raw Audit Data
                </CardTitle>
                <CardDescription>
                  Complete audit log entry for debugging purposes
                </CardDescription>
              </CardHeader>
              <CardContent className='p-6'>
                <ScrollArea className='h-48'>
                  <pre className='rounded border bg-gray-50 p-4 font-mono text-xs leading-relaxed'>
                    {JSON.stringify(auditLog, null, 2)}
                  </pre>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
