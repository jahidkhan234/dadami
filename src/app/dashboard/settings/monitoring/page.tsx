'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  IconActivity,
  IconAlertTriangle,
  IconCheck,
  IconClock,
  IconCpu,
  IconDatabase,
  IconNetwork,
  IconRefresh,
  IconServer,
  IconTrendingDown,
  IconTrendingUp,
  IconX
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface SystemMetric {
  name: string;
  value: string;
  unit: string;
  status: 'healthy' | 'warning' | 'critical';
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
  color: string;
  threshold: {
    warning: number;
    critical: number;
  };
}

interface Alert {
  id: string;
  type: 'CPU' | 'MEMORY' | 'DISK' | 'NETWORK' | 'DATABASE';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  timestamp: string;
  resolved: boolean;
}

interface ServiceStatus {
  name: string;
  status: 'running' | 'stopped' | 'error' | 'maintenance';
  uptime: string;
  lastCheck: string;
  responseTime?: number;
}

const SystemMonitoringPage = () => {
  const [metrics, setMetrics] = useState<SystemMetric[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [services, setServices] = useState<ServiceStatus[]>([]);
  const [loading, setLoading] = useState(false);

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockMetrics: SystemMetric[] = [
      {
        name: 'CPU Usage',
        value: '45',
        unit: '%',
        status: 'healthy',
        trend: 'stable',
        icon: <IconCpu className='h-4 w-4' />,
        color: 'text-green-600',
        threshold: { warning: 70, critical: 90 }
      },
      {
        name: 'Memory Usage',
        value: '68',
        unit: '%',
        status: 'warning',
        trend: 'up',
        icon: <IconCpu className='h-4 w-4' />,
        color: 'text-yellow-600',
        threshold: { warning: 70, critical: 85 }
      },
      {
        name: 'Disk Usage',
        value: '78',
        unit: '%',
        status: 'warning',
        trend: 'up',
        icon: <IconDatabase className='h-4 w-4' />,
        color: 'text-yellow-600',
        threshold: { warning: 75, critical: 90 }
      },
      {
        name: 'Network I/O',
        value: '125',
        unit: 'Mbps',
        status: 'healthy',
        trend: 'down',
        icon: <IconNetwork className='h-4 w-4' />,
        color: 'text-green-600',
        threshold: { warning: 500, critical: 800 }
      },
      {
        name: 'Database Connections',
        value: '23',
        unit: 'active',
        status: 'healthy',
        trend: 'stable',
        icon: <IconDatabase className='h-4 w-4' />,
        color: 'text-green-600',
        threshold: { warning: 80, critical: 95 }
      },
      {
        name: 'Response Time',
        value: '145',
        unit: 'ms',
        status: 'healthy',
        trend: 'down',
        icon: <IconActivity className='h-4 w-4' />,
        color: 'text-green-600',
        threshold: { warning: 500, critical: 1000 }
      }
    ];

    const mockAlerts: Alert[] = [
      {
        id: '1',
        type: 'MEMORY',
        severity: 'MEDIUM',
        message: 'Memory usage has exceeded 70% threshold',
        timestamp: '2024-01-15T10:30:00Z',
        resolved: false
      },
      {
        id: '2',
        type: 'DISK',
        severity: 'HIGH',
        message: 'Disk usage is approaching critical levels (78%)',
        timestamp: '2024-01-15T09:15:00Z',
        resolved: false
      },
      {
        id: '3',
        type: 'DATABASE',
        severity: 'LOW',
        message: 'Database connection pool utilization is high',
        timestamp: '2024-01-15T08:45:00Z',
        resolved: true
      },
      {
        id: '4',
        type: 'CPU',
        severity: 'CRITICAL',
        message: 'CPU usage spiked to 95% for 5 minutes',
        timestamp: '2024-01-15T08:30:00Z',
        resolved: true
      }
    ];

    const mockServices: ServiceStatus[] = [
      {
        name: 'Web Server',
        status: 'running',
        uptime: '15 days, 3 hours',
        lastCheck: '2024-01-15T10:30:00Z',
        responseTime: 145
      },
      {
        name: 'Database',
        status: 'running',
        uptime: '15 days, 3 hours',
        lastCheck: '2024-01-15T10:30:00Z',
        responseTime: 23
      },
      {
        name: 'Redis Cache',
        status: 'running',
        uptime: '15 days, 3 hours',
        lastCheck: '2024-01-15T10:30:00Z',
        responseTime: 2
      },
      {
        name: 'Payment Gateway',
        status: 'running',
        uptime: '15 days, 3 hours',
        lastCheck: '2024-01-15T10:30:00Z',
        responseTime: 89
      },
      {
        name: 'Email Service',
        status: 'maintenance',
        uptime: '14 days, 8 hours',
        lastCheck: '2024-01-15T10:30:00Z'
      },
      {
        name: 'File Storage',
        status: 'error',
        uptime: '0 days, 0 hours',
        lastCheck: '2024-01-15T10:30:00Z'
      }
    ];

    setMetrics(mockMetrics);
    setAlerts(mockAlerts);
    setServices(mockServices);
  }, []);

  const handleResolveAlert = async (alertId: string) => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setAlerts((prev) =>
        prev.map((alert) =>
          alert.id === alertId ? { ...alert, resolved: true } : alert
        )
      );
      toast.success('Alert resolved successfully');
    } catch (error) {
      toast.error('Failed to resolve alert');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshMetrics = async () => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      toast.success('Metrics refreshed successfully');
    } catch (error) {
      toast.error('Failed to refresh metrics');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      healthy: 'bg-green-100 text-green-800',
      warning: 'bg-yellow-100 text-yellow-800',
      critical: 'bg-red-100 text-red-800',
      running: 'bg-green-100 text-green-800',
      stopped: 'bg-red-100 text-red-800',
      error: 'bg-red-100 text-red-800',
      maintenance: 'bg-yellow-100 text-yellow-800',
      LOW: 'bg-blue-100 text-blue-800',
      MEDIUM: 'bg-yellow-100 text-yellow-800',
      HIGH: 'bg-orange-100 text-orange-800',
      CRITICAL: 'bg-red-100 text-red-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <IconTrendingUp className='h-4 w-4 text-red-600' />;
      case 'down':
        return <IconTrendingDown className='h-4 w-4 text-green-600' />;
      default:
        return <IconClock className='h-4 w-4 text-gray-600' />;
    }
  };

  const getProgressValue = (value: string) => {
    const num = parseInt(value.replace('%', ''));
    return isNaN(num) ? 0 : num;
  };

  const getProgressColor = (
    value: number,
    threshold: { warning: number; critical: number }
  ) => {
    if (value >= threshold.critical) return 'bg-red-500';
    if (value >= threshold.warning) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-2xl font-bold'>System Monitoring</h2>
          <p className='text-muted-foreground'>
            Monitor system performance, health, and service status
          </p>
        </div>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={handleRefreshMetrics}
            disabled={loading}
          >
            <IconRefresh className='mr-2 h-4 w-4' />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue='overview' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='metrics'>Metrics</TabsTrigger>
          <TabsTrigger value='alerts'>Alerts</TabsTrigger>
          <TabsTrigger value='services'>Services</TabsTrigger>
        </TabsList>

        <TabsContent value='overview' className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
            {metrics.slice(0, 6).map((metric, index) => (
              <Card key={index}>
                <CardHeader className='pb-2'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <div className={metric.color}>{metric.icon}</div>
                      <CardTitle className='text-sm font-medium'>
                        {metric.name}
                      </CardTitle>
                    </div>
                    <div className='flex items-center gap-1'>
                      {getTrendIcon(metric.trend)}
                      <Badge className={getStatusColor(metric.status)}>
                        {metric.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className='text-2xl font-bold'>
                    {metric.value}
                    {metric.unit}
                  </div>
                  {metric.unit === '%' && (
                    <Progress
                      value={getProgressValue(metric.value)}
                      className={`mt-2 ${getProgressColor(getProgressValue(metric.value), metric.threshold)}`}
                    />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <Card>
              <CardHeader>
                <CardTitle className='text-lg'>System Health</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold text-green-600'>92%</div>
                <p className='text-muted-foreground text-sm'>
                  Overall system health
                </p>
                <Progress value={92} className='mt-2' />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className='text-lg'>Active Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold text-red-600'>
                  {alerts.filter((a) => !a.resolved).length}
                </div>
                <p className='text-muted-foreground text-sm'>
                  unresolved alerts
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value='metrics' className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            {metrics.map((metric, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <div className={metric.color}>{metric.icon}</div>
                      <CardTitle className='text-lg'>{metric.name}</CardTitle>
                    </div>
                    <div className='flex items-center gap-1'>
                      {getTrendIcon(metric.trend)}
                      <Badge className={getStatusColor(metric.status)}>
                        {metric.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className='text-3xl font-bold'>
                    {metric.value}
                    {metric.unit}
                  </div>
                  {metric.unit === '%' && (
                    <div className='mt-4'>
                      <div className='text-muted-foreground mb-2 flex justify-between text-sm'>
                        <span>Current: {metric.value}%</span>
                        <span>Threshold: {metric.threshold.warning}%</span>
                      </div>
                      <Progress
                        value={getProgressValue(metric.value)}
                        className={getProgressColor(
                          getProgressValue(metric.value),
                          metric.threshold
                        )}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='alerts' className='space-y-4'>
          <div className='space-y-4'>
            {alerts.map((alert) => (
              <Card
                key={alert.id}
                className={alert.resolved ? 'opacity-60' : ''}
              >
                <CardContent className='pt-6'>
                  <div className='flex items-start justify-between'>
                    <div className='flex items-start space-x-4'>
                      <div className='flex-shrink-0'>
                        <IconAlertTriangle
                          className={`h-5 w-5 ${
                            alert.severity === 'CRITICAL'
                              ? 'text-red-600'
                              : alert.severity === 'HIGH'
                                ? 'text-orange-600'
                                : alert.severity === 'MEDIUM'
                                  ? 'text-yellow-600'
                                  : 'text-blue-600'
                          }`}
                        />
                      </div>
                      <div className='flex-1 space-y-1'>
                        <div className='flex items-center gap-2'>
                          <h3 className='font-medium'>{alert.type} Alert</h3>
                          <Badge className={getStatusColor(alert.severity)}>
                            {alert.severity}
                          </Badge>
                          {alert.resolved && (
                            <Badge
                              variant='outline'
                              className='bg-green-100 text-green-800'
                            >
                              Resolved
                            </Badge>
                          )}
                        </div>
                        <p className='text-muted-foreground text-sm'>
                          {alert.message}
                        </p>
                        <div className='text-muted-foreground text-xs'>
                          <p>
                            Time: {new Date(alert.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    {!alert.resolved && (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => handleResolveAlert(alert.id)}
                        disabled={loading}
                      >
                        <IconCheck className='mr-2 h-4 w-4' />
                        Resolve
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='services' className='space-y-4'>
          <div className='space-y-4'>
            {services.map((service) => (
              <Card key={service.name}>
                <CardContent className='pt-6'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center space-x-4'>
                      <div className='flex-shrink-0'>
                        <IconServer className='h-5 w-5' />
                      </div>
                      <div className='flex-1 space-y-1'>
                        <div className='flex items-center gap-2'>
                          <h3 className='font-medium'>{service.name}</h3>
                          <Badge className={getStatusColor(service.status)}>
                            {service.status}
                          </Badge>
                        </div>
                        <div className='text-muted-foreground text-sm'>
                          <p>Uptime: {service.uptime}</p>
                          <p>
                            Last check:{' '}
                            {new Date(service.lastCheck).toLocaleString()}
                          </p>
                          {service.responseTime && (
                            <p>Response time: {service.responseTime}ms</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className='flex items-center gap-2'>
                      {service.status === 'running' && (
                        <div className='flex items-center gap-1 text-green-600'>
                          <IconCheck className='h-4 w-4' />
                          <span className='text-sm'>Healthy</span>
                        </div>
                      )}
                      {service.status === 'error' && (
                        <div className='flex items-center gap-1 text-red-600'>
                          <IconX className='h-4 w-4' />
                          <span className='text-sm'>Error</span>
                        </div>
                      )}
                      {service.status === 'maintenance' && (
                        <div className='flex items-center gap-1 text-yellow-600'>
                          <IconClock className='h-4 w-4' />
                          <span className='text-sm'>Maintenance</span>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SystemMonitoringPage;
