'use client';

import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { getAuditStats } from '@/lib/actions/audit.actions';
import {
  Activity,
  AlertTriangle,
  Clock,
  Loader2,
  Shield,
  TrendingUp,
  Users
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface AuditStats {
  totalLogs: number;
  criticalLogs: number;
  highSeverityLogs: number;
  recentLogs: number;
  topActions: Array<{
    action: string;
    _count: { action: number };
  }>;
  topUsers: Array<{
    userId: string;
    _count: { userId: number };
  }>;
}

export function AuditStatistics() {
  const [stats, setStats] = useState<AuditStats>({
    totalLogs: 0,
    criticalLogs: 0,
    highSeverityLogs: 0,
    recentLogs: 0,
    topActions: [],
    topUsers: []
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const result = await getAuditStats();
      if (result.success) {
        setStats(result.stats);
      }
    } catch (error) {
      console.error('Failed to fetch audit stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Activity className='h-5 w-5' />
            Audit Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex items-center justify-center py-8'>
            <Loader2 className='mr-2 h-6 w-6 animate-spin' />
            <span>Loading statistics...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
      {/* Total Logs */}
      <Card>
        <CardContent className='p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm font-medium text-gray-600'>Total Logs</p>
              <p className='text-2xl font-bold'>
                {stats.totalLogs.toLocaleString()}
              </p>
            </div>
            <Activity className='h-8 w-8 text-blue-600' />
          </div>
        </CardContent>
      </Card>

      {/* Critical Logs */}
      <Card>
        <CardContent className='p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm font-medium text-gray-600'>
                Critical (24h)
              </p>
              <p className='text-2xl font-bold text-red-600'>
                {stats.criticalLogs}
              </p>
            </div>
            <AlertTriangle className='h-8 w-8 text-red-600' />
          </div>
        </CardContent>
      </Card>

      {/* High Severity */}
      <Card>
        <CardContent className='p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm font-medium text-gray-600'>
                High Severity (7d)
              </p>
              <p className='text-2xl font-bold text-orange-600'>
                {stats.highSeverityLogs}
              </p>
            </div>
            <Shield className='h-8 w-8 text-orange-600' />
          </div>
        </CardContent>
      </Card>

      {/* Recent Logs */}
      <Card>
        <CardContent className='p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm font-medium text-gray-600'>Recent (24h)</p>
              <p className='text-2xl font-bold text-green-600'>
                {stats.recentLogs}
              </p>
            </div>
            <Clock className='h-8 w-8 text-green-600' />
          </div>
        </CardContent>
      </Card>

      {/* Top Actions */}
      <Card className='md:col-span-2'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <TrendingUp className='h-5 w-5' />
            Top Actions
          </CardTitle>
          <CardDescription>Most frequently performed actions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-3'>
            {stats.topActions.map((action, index) => (
              <div
                key={action.action}
                className='flex items-center justify-between'
              >
                <div className='flex items-center gap-3'>
                  <Badge variant='outline'>{index + 1}</Badge>
                  <span className='text-sm font-medium'>
                    {action.action.replace(/_/g, ' ')}
                  </span>
                </div>
                <Badge variant='secondary'>{action._count.action} times</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Top Users */}
      <Card className='md:col-span-2'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <Users className='h-5 w-5' />
            Most Active Users
          </CardTitle>
          <CardDescription>
            Users with the most audit log entries
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-3'>
            {stats.topUsers.map((user, index) => (
              <div
                key={user.userId}
                className='flex items-center justify-between'
              >
                <div className='flex items-center gap-3'>
                  <Badge variant='outline'>{index + 1}</Badge>
                  <span className='text-sm font-medium'>
                    User ID: {user.userId}
                  </span>
                </div>
                <Badge variant='secondary'>{user._count.userId} actions</Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
