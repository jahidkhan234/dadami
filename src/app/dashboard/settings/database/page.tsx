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
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  IconActivity,
  IconDatabase,
  IconDownload,
  IconRefresh,
  IconServer,
  IconSettings,
  IconShield,
  IconTrash
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface DatabaseMetric {
  name: string;
  value: string;
  status: 'healthy' | 'warning' | 'critical';
  icon: React.ReactNode;
  color: string;
}

interface DatabaseTable {
  name: string;
  rows: number;
  size: string;
  lastUpdated: string;
  status: 'active' | 'maintenance' | 'error';
}

interface Backup {
  id: string;
  name: string;
  size: string;
  createdAt: string;
  status: 'completed' | 'in_progress' | 'failed';
  type: 'full' | 'incremental';
}

const DatabaseManagementPage = () => {
  const [metrics, setMetrics] = useState<DatabaseMetric[]>([]);
  const [tables, setTables] = useState<DatabaseTable[]>([]);
  const [backups, setBackups] = useState<Backup[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockMetrics: DatabaseMetric[] = [
      {
        name: 'Connection Pool',
        value: '45/100',
        status: 'healthy',
        icon: <IconServer className='h-4 w-4' />,
        color: 'text-green-600'
      },
      {
        name: 'Query Performance',
        value: '2.3ms',
        status: 'healthy',
        icon: <IconActivity className='h-4 w-4' />,
        color: 'text-green-600'
      },
      {
        name: 'Storage Usage',
        value: '68%',
        status: 'warning',
        icon: <IconDatabase className='h-4 w-4' />,
        color: 'text-yellow-600'
      },
      {
        name: 'Memory Usage',
        value: '85%',
        status: 'warning',
        icon: <IconServer className='h-4 w-4' />,
        color: 'text-yellow-600'
      },
      {
        name: 'CPU Usage',
        value: '45%',
        status: 'healthy',
        icon: <IconActivity className='h-4 w-4' />,
        color: 'text-green-600'
      },
      {
        name: 'Active Connections',
        value: '23',
        status: 'healthy',
        icon: <IconShield className='h-4 w-4' />,
        color: 'text-green-600'
      }
    ];

    const mockTables: DatabaseTable[] = [
      {
        name: 'users',
        rows: 1250,
        size: '2.3 MB',
        lastUpdated: '2024-01-15T10:30:00Z',
        status: 'active'
      },
      {
        name: 'transactions',
        rows: 45600,
        size: '15.7 MB',
        lastUpdated: '2024-01-15T10:29:00Z',
        status: 'active'
      },
      {
        name: 'wallets',
        rows: 1250,
        size: '1.8 MB',
        lastUpdated: '2024-01-15T10:28:00Z',
        status: 'active'
      },
      {
        name: 'audit_logs',
        rows: 89200,
        size: '45.2 MB',
        lastUpdated: '2024-01-15T10:27:00Z',
        status: 'active'
      },
      {
        name: 'withdrawal_requests',
        rows: 3400,
        size: '3.1 MB',
        lastUpdated: '2024-01-15T10:26:00Z',
        status: 'maintenance'
      },
      {
        name: 'system_configs',
        rows: 25,
        size: '0.1 MB',
        lastUpdated: '2024-01-15T10:25:00Z',
        status: 'active'
      }
    ];

    const mockBackups: Backup[] = [
      {
        id: '1',
        name: 'full_backup_20240115',
        size: '2.1 GB',
        createdAt: '2024-01-15T02:00:00Z',
        status: 'completed',
        type: 'full'
      },
      {
        id: '2',
        name: 'incremental_backup_20240115',
        size: '156 MB',
        createdAt: '2024-01-15T14:00:00Z',
        status: 'completed',
        type: 'incremental'
      },
      {
        id: '3',
        name: 'full_backup_20240114',
        size: '2.0 GB',
        createdAt: '2024-01-14T02:00:00Z',
        status: 'completed',
        type: 'full'
      },
      {
        id: '4',
        name: 'backup_20240113',
        size: '1.9 GB',
        createdAt: '2024-01-13T02:00:00Z',
        status: 'failed',
        type: 'full'
      }
    ];

    setMetrics(mockMetrics);
    setTables(mockTables);
    setBackups(mockBackups);
  }, []);

  const handleCreateBackup = async () => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const newBackup: Backup = {
        id: Date.now().toString(),
        name: `backup_${new Date().toISOString().split('T')[0]}`,
        size: '0 MB',
        createdAt: new Date().toISOString(),
        status: 'in_progress',
        type: 'full'
      };
      setBackups((prev) => [newBackup, ...prev]);
      toast.success('Backup process started');
    } catch (error) {
      toast.error('Failed to start backup process');
    } finally {
      setLoading(false);
    }
  };

  const handleOptimizeTable = async (tableName: string) => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setTables((prev) =>
        prev.map((table) =>
          table.name === tableName
            ? { ...table, lastUpdated: new Date().toISOString() }
            : table
        )
      );
      toast.success(`Table ${tableName} optimized successfully`);
    } catch (error) {
      toast.error('Failed to optimize table');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBackup = async (backupId: string) => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setBackups((prev) => prev.filter((backup) => backup.id !== backupId));
      toast.success('Backup deleted successfully');
    } catch (error) {
      toast.error('Failed to delete backup');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      healthy: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      critical: 'bg-red-100 text-red-800',
      active: 'bg-green-100 text-green-800',
      maintenance: 'bg-yellow-100 text-yellow-800',
      error: 'bg-red-100 text-red-800',
      completed: 'bg-green-100 text-green-800',
      in_progress: 'bg-blue-100 text-blue-800',
      failed: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getProgressValue = (value: string) => {
    const num = parseInt(value.replace('%', ''));
    return isNaN(num) ? 0 : num;
  };

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-2xl font-bold'>Database Management</h2>
          <p className='text-muted-foreground'>
            Monitor database performance, manage tables, and handle backups
          </p>
        </div>
        <div className='flex gap-2'>
          <Button variant='outline' size='sm'>
            <IconRefresh className='mr-2 h-4 w-4' />
            Refresh
          </Button>
          <Button size='sm' onClick={handleCreateBackup} disabled={loading}>
            <IconDatabase className='mr-2 h-4 w-4' />
            Create Backup
          </Button>
        </div>
      </div>

      <Tabs defaultValue='overview' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='tables'>Tables</TabsTrigger>
          <TabsTrigger value='backups'>Backups</TabsTrigger>
          <TabsTrigger value='performance'>Performance</TabsTrigger>
        </TabsList>

        <TabsContent value='overview' className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
            {metrics.map((metric, index) => (
              <Card key={index}>
                <CardHeader className='pb-2'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <div className={metric.color}>{metric.icon}</div>
                      <CardTitle className='text-sm font-medium'>
                        {metric.name}
                      </CardTitle>
                    </div>
                    <Badge className={getStatusColor(metric.status)}>
                      {metric.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>{metric.value}</div>
                  {metric.name.includes('Usage') && (
                    <Progress
                      value={getProgressValue(metric.value)}
                      className='mt-2'
                    />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <Card>
              <CardHeader>
                <CardTitle className='text-lg'>Database Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold text-green-600'>98%</div>
                <p className='text-muted-foreground text-sm'>
                  Overall database health
                </p>
                <Progress value={98} className='mt-2' />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className='text-lg'>Last Backup</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>
                  {backups.length > 0
                    ? new Date(backups[0].createdAt).toLocaleDateString()
                    : 'N/A'}
                </div>
                <p className='text-muted-foreground text-sm'>
                  {backups.length > 0
                    ? backups[0].size
                    : 'No backups available'}
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value='tables' className='space-y-4'>
          <div className='space-y-4'>
            {tables.map((table) => (
              <Card key={table.name}>
                <CardContent className='pt-6'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center space-x-4'>
                      <div className='flex-shrink-0'>
                        <IconDatabase className='h-5 w-5' />
                      </div>
                      <div className='flex-1 space-y-1'>
                        <div className='flex items-center gap-2'>
                          <h3 className='font-medium'>{table.name}</h3>
                          <Badge className={getStatusColor(table.status)}>
                            {table.status}
                          </Badge>
                        </div>
                        <div className='text-muted-foreground text-sm'>
                          <p>Rows: {table.rows.toLocaleString()}</p>
                          <p>Size: {table.size}</p>
                          <p>
                            Last updated:{' '}
                            {new Date(table.lastUpdated).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className='flex gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => handleOptimizeTable(table.name)}
                        disabled={loading}
                      >
                        <IconSettings className='h-4 w-4' />
                      </Button>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => setSelectedTable(table.name)}
                      >
                        <IconActivity className='h-4 w-4' />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='backups' className='space-y-4'>
          <div className='space-y-4'>
            {backups.map((backup) => (
              <Card key={backup.id}>
                <CardContent className='pt-6'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center space-x-4'>
                      <div className='flex-shrink-0'>
                        <IconDatabase className='h-5 w-5' />
                      </div>
                      <div className='flex-1 space-y-1'>
                        <div className='flex items-center gap-2'>
                          <h3 className='font-medium'>{backup.name}</h3>
                          <Badge className={getStatusColor(backup.status)}>
                            {backup.status}
                          </Badge>
                          <Badge variant='outline'>{backup.type}</Badge>
                        </div>
                        <div className='text-muted-foreground text-sm'>
                          <p>Size: {backup.size}</p>
                          <p>
                            Created:{' '}
                            {new Date(backup.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className='flex gap-2'>
                      {backup.status === 'completed' && (
                        <Button variant='outline' size='sm'>
                          <IconDownload className='h-4 w-4' />
                        </Button>
                      )}
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => handleDeleteBackup(backup.id)}
                        disabled={loading}
                      >
                        <IconTrash className='h-4 w-4' />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='performance' className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <Card>
              <CardHeader>
                <CardTitle>Query Performance</CardTitle>
                <CardDescription>Average query execution time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-green-600'>2.3ms</div>
                <p className='text-muted-foreground mt-2 text-sm'>
                  Target: &lt; 5ms
                </p>
                <Progress value={46} className='mt-2' />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Connection Pool</CardTitle>
                <CardDescription>Active database connections</CardDescription>
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-blue-600'>45/100</div>
                <p className='text-muted-foreground mt-2 text-sm'>
                  Optimal range: 40-80
                </p>
                <Progress value={45} className='mt-2' />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Cache Hit Rate</CardTitle>
                <CardDescription>Database cache efficiency</CardDescription>
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-green-600'>94%</div>
                <p className='text-muted-foreground mt-2 text-sm'>
                  Target: &gt; 90%
                </p>
                <Progress value={94} className='mt-2' />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Index Usage</CardTitle>
                <CardDescription>Database index utilization</CardDescription>
              </CardHeader>
              <CardContent>
                <div className='text-3xl font-bold text-yellow-600'>78%</div>
                <p className='text-muted-foreground mt-2 text-sm'>
                  Target: &gt; 85%
                </p>
                <Progress value={78} className='mt-2' />
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DatabaseManagementPage;
