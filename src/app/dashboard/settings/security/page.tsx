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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  IconAlertTriangle,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconKey,
  IconLock,
  IconRefresh,
  IconSettings,
  IconShield,
  IconX
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface SecurityConfig {
  id: string;
  key: string;
  value: string;
  description: string;
  isActive: boolean;
  category: 'authentication' | 'authorization' | 'encryption' | 'monitoring';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

interface SecurityEvent {
  id: string;
  type:
    | 'LOGIN_ATTEMPT'
    | 'PERMISSION_DENIED'
    | 'SUSPICIOUS_ACTIVITY'
    | 'PASSWORD_CHANGE';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  resolved: boolean;
}

const SecuritySettingsPage = () => {
  const [securityConfigs, setSecurityConfigs] = useState<SecurityConfig[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingConfig, setEditingConfig] = useState<SecurityConfig | null>(
    null
  );
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>(
    {}
  );

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockConfigs: SecurityConfig[] = [
      {
        id: '1',
        key: 'password_min_length',
        value: '8',
        description: 'Minimum password length requirement',
        isActive: true,
        category: 'authentication',
        severity: 'HIGH'
      },
      {
        id: '2',
        key: 'password_require_special_chars',
        value: 'true',
        description: 'Require special characters in passwords',
        isActive: true,
        category: 'authentication',
        severity: 'HIGH'
      },
      {
        id: '3',
        key: 'max_login_attempts',
        value: '5',
        description: 'Maximum failed login attempts before lockout',
        isActive: true,
        category: 'authentication',
        severity: 'CRITICAL'
      },
      {
        id: '4',
        key: 'session_timeout_minutes',
        value: '30',
        description: 'Session timeout in minutes',
        isActive: true,
        category: 'authentication',
        severity: 'MEDIUM'
      },
      {
        id: '5',
        key: 'two_factor_required',
        value: 'false',
        description: 'Require two-factor authentication for admin users',
        isActive: false,
        category: 'authentication',
        severity: 'HIGH'
      },
      {
        id: '6',
        key: 'ip_whitelist_enabled',
        value: 'false',
        description: 'Enable IP whitelist for admin access',
        isActive: false,
        category: 'authorization',
        severity: 'HIGH'
      },
      {
        id: '7',
        key: 'encryption_algorithm',
        value: 'AES-256',
        description: 'Data encryption algorithm',
        isActive: true,
        category: 'encryption',
        severity: 'CRITICAL'
      },
      {
        id: '8',
        key: 'audit_log_retention_days',
        value: '90',
        description: 'Number of days to retain audit logs',
        isActive: true,
        category: 'monitoring',
        severity: 'MEDIUM'
      }
    ];

    const mockEvents: SecurityEvent[] = [
      {
        id: '1',
        type: 'LOGIN_ATTEMPT',
        severity: 'HIGH',
        description: 'Multiple failed login attempts from IP 192.168.1.100',
        ipAddress: '192.168.1.100',
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        timestamp: '2024-01-15T10:30:00Z',
        resolved: false
      },
      {
        id: '2',
        type: 'SUSPICIOUS_ACTIVITY',
        severity: 'CRITICAL',
        description:
          'Unusual withdrawal pattern detected for user john@example.com',
        ipAddress: '192.168.1.101',
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
        timestamp: '2024-01-15T09:15:00Z',
        resolved: false
      },
      {
        id: '3',
        type: 'PERMISSION_DENIED',
        severity: 'MEDIUM',
        description: 'Unauthorized access attempt to admin settings',
        ipAddress: '192.168.1.102',
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15',
        timestamp: '2024-01-15T08:45:00Z',
        resolved: true
      }
    ];

    setSecurityConfigs(mockConfigs);
    setSecurityEvents(mockEvents);
  }, []);

  const categories = [
    {
      value: 'authentication',
      label: 'Authentication',
      color: 'bg-blue-100 text-blue-800',
      icon: IconLock
    },
    {
      value: 'authorization',
      label: 'Authorization',
      color: 'bg-green-100 text-green-800',
      icon: IconKey
    },
    {
      value: 'encryption',
      label: 'Encryption',
      color: 'bg-purple-100 text-purple-800',
      icon: IconShield
    },
    {
      value: 'monitoring',
      label: 'Monitoring',
      color: 'bg-orange-100 text-orange-800',
      icon: IconEye
    }
  ];

  const handleSaveConfig = async (config: SecurityConfig) => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSecurityConfigs((prev) =>
        prev.map((c) => (c.id === config.id ? config : c))
      );
      setEditingConfig(null);
      toast.success('Security configuration updated successfully');
    } catch (error) {
      toast.error('Failed to update security configuration');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveEvent = async (eventId: string) => {
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSecurityEvents((prev) =>
        prev.map((e) => (e.id === eventId ? { ...e, resolved: true } : e))
      );
      toast.success('Security event resolved');
    } catch (error) {
      toast.error('Failed to resolve security event');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    const colors = {
      LOW: 'bg-green-100 text-green-800',
      MEDIUM: 'bg-yellow-100 text-yellow-800',
      HIGH: 'bg-orange-100 text-orange-800',
      CRITICAL: 'bg-red-100 text-red-800'
    };
    return (
      colors[severity as keyof typeof colors] || 'bg-gray-100 text-gray-800'
    );
  };

  const getCategoryColor = (category: string) => {
    return (
      categories.find((c) => c.value === category)?.color ||
      'bg-gray-100 text-gray-800'
    );
  };

  const getCategoryIcon = (category: string) => {
    return categories.find((c) => c.value === category)?.icon || IconSettings;
  };

  const getEventTypeColor = (type: string) => {
    const colors = {
      LOGIN_ATTEMPT: 'bg-red-100 text-red-800',
      PERMISSION_DENIED: 'bg-orange-100 text-orange-800',
      SUSPICIOUS_ACTIVITY: 'bg-purple-100 text-purple-800',
      PASSWORD_CHANGE: 'bg-blue-100 text-blue-800'
    };
    return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-2xl font-bold'>Security Settings</h2>
          <p className='text-muted-foreground'>
            Manage security configurations, permissions, and monitor security
            events
          </p>
        </div>
        <div className='flex gap-2'>
          <Button variant='outline' size='sm'>
            <IconRefresh className='mr-2 h-4 w-4' />
            Refresh
          </Button>
          <Button size='sm'>
            {/* < className='mr-2 h-4 w-4' /> */}
            Save All
          </Button>
        </div>
      </div>

      <Tabs defaultValue='overview' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='authentication'>Authentication</TabsTrigger>
          <TabsTrigger value='authorization'>Authorization</TabsTrigger>
          <TabsTrigger value='encryption'>Encryption</TabsTrigger>
          <TabsTrigger value='events'>Security Events</TabsTrigger>
        </TabsList>

        <TabsContent value='overview' className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
            {categories.map((category) => {
              const count = securityConfigs.filter(
                (c) => c.category === category.value
              ).length;
              const Icon = getCategoryIcon(category.value);
              return (
                <Card key={category.value}>
                  <CardHeader className='pb-2'>
                    <div className='flex items-center gap-2'>
                      <Icon className='h-4 w-4' />
                      <CardTitle className='text-sm font-medium'>
                        {category.label}
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold'>{count}</div>
                    <p className='text-muted-foreground text-xs'>
                      configurations
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
            <Card>
              <CardHeader>
                <CardTitle className='text-lg'>
                  Active Security Events
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold text-red-600'>
                  {securityEvents.filter((e) => !e.resolved).length}
                </div>
                <p className='text-muted-foreground text-sm'>
                  unresolved events
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className='text-lg'>Security Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold text-green-600'>85%</div>
                <p className='text-muted-foreground text-sm'>
                  overall security rating
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {categories.slice(0, 3).map((category) => (
          <TabsContent
            key={category.value}
            value={category.value}
            className='space-y-4'
          >
            <div className='space-y-4'>
              {securityConfigs
                .filter((config) => config.category === category.value)
                .map((config) => {
                  const Icon = getCategoryIcon(config.category);
                  return (
                    <Card key={config.id}>
                      <CardHeader>
                        <div className='flex items-center justify-between'>
                          <div className='flex items-center gap-2'>
                            <Icon className='h-4 w-4' />
                            <CardTitle className='text-lg'>
                              {config.key}
                            </CardTitle>
                            <Badge
                              className={getSeverityColor(config.severity)}
                            >
                              {config.severity}
                            </Badge>
                            <Badge
                              variant={
                                config.isActive ? 'default' : 'secondary'
                              }
                            >
                              {config.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => setEditingConfig(config)}
                          >
                            <IconSettings className='h-4 w-4' />
                          </Button>
                        </div>
                        <CardDescription>{config.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className='space-y-2'>
                          <Label>Current Value</Label>
                          <div className='flex items-center gap-2'>
                            <Input
                              value={config.value}
                              readOnly
                              className='font-mono'
                              type={
                                config.key.includes('password')
                                  ? 'password'
                                  : 'text'
                              }
                            />
                            {config.key.includes('password') && (
                              <Button
                                variant='outline'
                                size='sm'
                                onClick={() =>
                                  setShowPasswords((prev) => ({
                                    ...prev,
                                    [config.id]: !prev[config.id]
                                  }))
                                }
                              >
                                {showPasswords[config.id] ? (
                                  <IconEyeOff className='h-4 w-4' />
                                ) : (
                                  <IconEye className='h-4 w-4' />
                                )}
                              </Button>
                            )}
                          </div>
                          <div className='text-muted-foreground text-xs'>
                            Last updated: {new Date().toLocaleString()}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </TabsContent>
        ))}

        <TabsContent value='events' className='space-y-4'>
          <div className='space-y-4'>
            {securityEvents.map((event) => (
              <Card
                key={event.id}
                className={event.resolved ? 'opacity-60' : ''}
              >
                <CardContent className='pt-6'>
                  <div className='flex items-start justify-between'>
                    <div className='flex items-start space-x-4'>
                      <div className='flex-shrink-0'>
                        <IconAlertTriangle
                          className={`h-5 w-5 ${
                            event.severity === 'CRITICAL'
                              ? 'text-red-600'
                              : event.severity === 'HIGH'
                                ? 'text-orange-600'
                                : event.severity === 'MEDIUM'
                                  ? 'text-yellow-600'
                                  : 'text-green-600'
                          }`}
                        />
                      </div>
                      <div className='flex-1 space-y-1'>
                        <div className='flex items-center gap-2'>
                          <h3 className='font-medium'>
                            {event.type.replace(/_/g, ' ')}
                          </h3>
                          <Badge className={getSeverityColor(event.severity)}>
                            {event.severity}
                          </Badge>
                          <Badge className={getEventTypeColor(event.type)}>
                            {event.type}
                          </Badge>
                          {event.resolved && (
                            <Badge
                              variant='outline'
                              className='bg-green-100 text-green-800'
                            >
                              Resolved
                            </Badge>
                          )}
                        </div>
                        <p className='text-muted-foreground text-sm'>
                          {event.description}
                        </p>
                        <div className='text-muted-foreground text-xs'>
                          <p>IP: {event.ipAddress}</p>
                          <p>
                            Time: {new Date(event.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                    {!event.resolved && (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => handleResolveEvent(event.id)}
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
      </Tabs>

      {/* Edit Config Modal */}
      {editingConfig && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
          <Card className='w-full max-w-md'>
            <CardHeader>
              <CardTitle>Edit Security Configuration</CardTitle>
              <CardDescription>
                Update the value for {editingConfig.key}
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-2'>
                <Label>Value</Label>
                <Input
                  value={editingConfig.value}
                  onChange={(e) =>
                    setEditingConfig((prev) =>
                      prev ? { ...prev, value: e.target.value } : null
                    )
                  }
                />
              </div>
              <div className='space-y-2'>
                <Label>Description</Label>
                <Textarea
                  value={editingConfig.description}
                  onChange={(e) =>
                    setEditingConfig((prev) =>
                      prev ? { ...prev, description: e.target.value } : null
                    )
                  }
                />
              </div>
              <div className='flex items-center space-x-2'>
                <Switch
                  id='active'
                  checked={editingConfig.isActive}
                  onCheckedChange={(checked) =>
                    setEditingConfig((prev) =>
                      prev ? { ...prev, isActive: checked } : null
                    )
                  }
                />
                <Label htmlFor='active'>Active</Label>
              </div>
              <div className='flex gap-2'>
                <Button
                  onClick={() => handleSaveConfig(editingConfig)}
                  disabled={loading}
                  className='flex-1'
                >
                  <IconCheck className='mr-2 h-4 w-4' />
                  Save
                </Button>
                <Button
                  variant='outline'
                  onClick={() => setEditingConfig(null)}
                  className='flex-1'
                >
                  <IconX className='mr-2 h-4 w-4' />
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SecuritySettingsPage;
