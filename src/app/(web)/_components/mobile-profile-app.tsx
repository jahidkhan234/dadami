'use client';

import { signOut, useSession } from 'next-auth/react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Camera,
  ChevronRight,
  CreditCard,
  FileText,
  Gamepad2,
  Globe,
  Lock,
  LogOut,
  MessageSquare,
  Moon,
  Settings,
  Shield,
  Star,
  TrendingUp,
  Trophy,
  User,
  Users
} from 'lucide-react';
import { useState } from 'react';

export default function MobileProfileApp() {
  const [currentView, setCurrentView] = useState('main');
  const session = useSession();
  const user = session.data?.user;

  // Mock agent check - in real app, this would come from the session
  const isAgent = user?.username?.includes('agent') || false;

  const handleLogout = () => {
    signOut({
      callbackUrl: '/auth/login',
      redirect: true
    });
    window.location.href = '/auth/login';
  };

  const menuItems = [
    {
      id: 'profile',
      label: 'Edit Profile',
      icon: User,
      description: 'Update your personal information'
    },
    {
      id: 'preferences',
      label: 'Preferences',
      icon: Settings,
      description: 'App settings and customization'
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      description: 'Manage your notifications'
    },
    {
      id: 'security',
      label: 'Privacy & Security',
      icon: Shield,
      description: 'Account security settings'
    },
    {
      id: 'gaming',
      label: 'Gaming Settings',
      icon: Gamepad2,
      description: 'Betting limits and controls'
    },
    {
      id: 'billing',
      label: 'Payment & Billing',
      icon: CreditCard,
      description: 'Manage your payments'
    }
  ];

  const agentMenuItems = [
    {
      id: 'agent-dashboard',
      label: 'Agent Dashboard',
      icon: BarChart3,
      description: 'View your performance stats'
    },
    {
      id: 'user-management',
      label: 'Manage Users',
      icon: Users,
      description: 'View and manage your users'
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: FileText,
      description: 'Generate and view reports'
    },
    {
      id: 'support-tickets',
      label: 'Support Tickets',
      icon: MessageSquare,
      description: 'Handle user support requests'
    }
  ];

  const allMenuItems = isAgent ? [...menuItems, ...agentMenuItems] : menuItems;

  const renderMainView = () => (
    <div className='container mx-auto flex h-full flex-col'>
      {/* Profile Section */}
      <div className='px-1 py-4'>
        <Card className='border-green-800/30 bg-gradient-to-br from-green-900/20 to-green-800/10'>
          <CardContent className='p-6'>
            <div className='flex items-center space-x-4'>
              <div className='relative'>
                <Avatar className='h-20 w-20 border-2 border-green-500/30'>
                  <AvatarImage
                    src={user?.image || '/placeholder.svg?height=80&width=80'}
                    alt='Profile'
                  />
                  <AvatarFallback className='bg-green-800 text-green-100'>
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className='absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full bg-green-500'>
                  <Camera className='h-3 w-3 text-white' />
                </div>
              </div>
              <div className='flex-1'>
                <h2 className='text-xl font-semibold text-white'>
                  {user?.username || 'User'}
                </h2>
                <p className='text-sm text-green-300'>{user?.email}</p>
                <div className='mt-2 flex items-center space-x-2'>
                  <Badge className='bg-green-600 text-white hover:bg-green-700'>
                    {isAgent ? 'Agent' : 'Pro Member'}
                  </Badge>
                  <Badge
                    variant='outline'
                    className='border-green-500 text-green-400'
                  >
                    Verified
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <div className='px-1 pb-4'>
        <div className='grid grid-cols-3 gap-3'>
          <Card className='border-green-800/20 bg-[#0a1a0a]/50'>
            <CardContent className='p-3 text-center'>
              <Trophy className='mx-auto mb-1 h-5 w-5 text-yellow-400' />
              <p className='text-lg font-bold text-white'>127</p>
              <p className='text-xs text-gray-400'>Wins</p>
            </CardContent>
          </Card>
          <Card className='border-green-800/20 bg-[#0a1a0a]/50'>
            <CardContent className='p-3 text-center'>
              <Star className='mx-auto mb-1 h-5 w-5 text-green-400' />
              <p className='text-lg font-bold text-white'>4.8</p>
              <p className='text-xs text-gray-400'>Rating</p>
            </CardContent>
          </Card>
          <Card className='border-green-800/20 bg-[#0a1a0a]/50'>
            <CardContent className='p-3 text-center'>
              <TrendingUp className='mx-auto mb-1 h-5 w-5 text-blue-400' />
              <p className='text-lg font-bold text-white'>89%</p>
              <p className='text-xs text-gray-400'>Win Rate</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Agent Stats - Only show if user is agent */}
      {isAgent && (
        <div className='px-1 pb-4'>
          <div className='grid grid-cols-2 gap-3'>
            <Card className='border-blue-800/20 bg-[#0a1a0a]/50'>
              <CardContent className='p-3 text-center'>
                <Users className='mx-auto mb-1 h-5 w-5 text-blue-400' />
                <p className='text-lg font-bold text-white'>45</p>
                <p className='text-xs text-gray-400'>Active Users</p>
              </CardContent>
            </Card>
            <Card className='border-purple-800/20 bg-[#0a1a0a]/50'>
              <CardContent className='p-3 text-center'>
                <BarChart3 className='mx-auto mb-1 h-5 w-5 text-purple-400' />
                <p className='text-lg font-bold text-white'>$12.5K</p>
                <p className='text-xs text-gray-400'>Revenue</p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Menu Items */}
      <div className='flex-1 px-1'>
        <div className='space-y-3'>
          {allMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.id}
                className='cursor-pointer border-green-800/20 bg-[#0a1a0a]/50 transition-colors hover:bg-[#0a1a0a]/70'
                onClick={() => setCurrentView(item.id)}
              >
                <CardContent className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center space-x-4'>
                      <div className='flex h-10 w-10 items-center justify-center rounded-full bg-green-600/20'>
                        <Icon className='h-5 w-5 text-green-400' />
                      </div>
                      <div>
                        <p className='font-medium text-white'>{item.label}</p>
                        <p className='text-sm text-green-300/70'>
                          {item.description}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className='h-5 w-5 text-green-400' />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Logout Button */}
      <div className='p-1 pt-4'>
        <Button
          variant='outline'
          className='h-12 w-full border-red-800/30 bg-red-950/20 text-red-400 hover:bg-red-950/40 hover:text-red-300'
          onClick={handleLogout}
        >
          <LogOut className='mr-2 h-5 w-5' />
          Sign Out
        </Button>
      </div>
    </div>
  );

  const renderDetailView = (type: string) => {
    const getTitle = () => {
      const item = allMenuItems.find((item) => item.id === type);
      return item?.label || 'Settings';
    };

    return (
      <div className='flex h-full flex-col'>
        {/* Header */}
        <div className='flex items-center p-6 pb-4'>
          <Button
            variant='ghost'
            size='icon'
            className='mr-3 text-green-400 hover:bg-green-950/20 hover:text-green-300'
            onClick={() => setCurrentView('main')}
          >
            <ArrowLeft className='h-6 w-6' />
          </Button>
          <h1 className='text-xl font-semibold text-white'>{getTitle()}</h1>
        </div>

        {/* Content */}
        <div className='flex-1 px-6 pb-6'>
          {type === 'profile' && (
            <div className='space-y-6'>
              <Card className='border-green-800/20 bg-[#0a1a0a]/50'>
                <CardContent className='space-y-4 p-6'>
                  <div className='space-y-2'>
                    <Label className='text-green-300'>Full Name</Label>
                    <Input
                      defaultValue='John Doe'
                      className='border-green-800/30 bg-green-950/20 text-white placeholder:text-green-400/50'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label className='text-green-300'>Email</Label>
                    <Input
                      defaultValue='john.doe@example.com'
                      className='border-green-800/30 bg-green-950/20 text-white placeholder:text-green-400/50'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label className='text-green-300'>Phone</Label>
                    <Input
                      defaultValue='+1 (555) 123-4567'
                      className='border-green-800/30 bg-green-950/20 text-white placeholder:text-green-400/50'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label className='text-green-300'>Bio</Label>
                    <Input
                      placeholder='Tell us about yourself...'
                      className='border-green-800/30 bg-green-950/20 text-white placeholder:text-green-400/50'
                    />
                  </div>
                </CardContent>
              </Card>
              <Button className='h-12 w-full bg-green-600 text-white hover:bg-green-700'>
                Save Changes
              </Button>
            </div>
          )}

          {type === 'preferences' && (
            <div className='space-y-4'>
              {[
                {
                  icon: Moon,
                  title: 'Dark Mode',
                  subtitle: 'Always enabled',
                  toggle: true,
                  disabled: true
                },
                {
                  icon: Globe,
                  title: 'Language',
                  subtitle: 'English (US)',
                  toggle: false
                },
                {
                  icon: Settings,
                  title: 'Auto-save',
                  subtitle: 'Save work automatically',
                  toggle: true,
                  checked: true
                }
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <Card
                    key={index}
                    className='border-green-800/20 bg-[#0a1a0a]/50'
                  >
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center space-x-3'>
                          <Icon className='h-5 w-5 text-green-400' />
                          <div>
                            <p className='font-medium text-white'>
                              {item.title}
                            </p>
                            <p className='text-sm text-green-300/70'>
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        {item.toggle ? (
                          <Switch
                            defaultChecked={item.checked}
                            disabled={item.disabled}
                            className='data-[state=checked]:bg-green-600'
                          />
                        ) : (
                          <ChevronRight className='h-4 w-4 text-green-400' />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {type === 'notifications' && (
            <div className='space-y-4'>
              {[
                {
                  title: 'Push Notifications',
                  subtitle: 'Receive app notifications',
                  checked: true
                },
                {
                  title: 'Email Updates',
                  subtitle: 'Get updates via email',
                  checked: false
                },
                {
                  title: 'Bet Alerts',
                  subtitle: 'Get notified about bet results',
                  checked: true
                },
                {
                  title: 'Promotional',
                  subtitle: 'Promotional content',
                  checked: false
                }
              ].map((item, index) => (
                <Card
                  key={index}
                  className='border-green-800/20 bg-[#0a1a0a]/50'
                >
                  <CardContent className='p-4'>
                    <div className='flex items-center justify-between'>
                      <div>
                        <p className='font-medium text-white'>{item.title}</p>
                        <p className='text-sm text-green-300/70'>
                          {item.subtitle}
                        </p>
                      </div>
                      <Switch
                        defaultChecked={item.checked}
                        className='data-[state=checked]:bg-green-600'
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {type === 'security' && (
            <div className='space-y-4'>
              {[
                {
                  icon: Lock,
                  title: 'Change Password',
                  subtitle: 'Update your password'
                },
                {
                  title: 'Two-Factor Auth',
                  subtitle: 'Extra security layer',
                  toggle: true
                },
                {
                  title: 'Login Alerts',
                  subtitle: 'Get notified of new logins',
                  toggle: true,
                  checked: true
                },
                {
                  title: 'Session Management',
                  subtitle: 'Manage active sessions',
                  toggle: false
                }
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <Card
                    key={index}
                    className='border-green-800/20 bg-[#0a1a0a]/50'
                  >
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div className='flex items-center space-x-3'>
                          {Icon && <Icon className='h-5 w-5 text-green-400' />}
                          <div>
                            <p className='font-medium text-white'>
                              {item.title}
                            </p>
                            <p className='text-sm text-green-300/70'>
                              {item.subtitle}
                            </p>
                          </div>
                        </div>
                        {item.toggle ? (
                          <Switch
                            defaultChecked={item.checked}
                            className='data-[state=checked]:bg-green-600'
                          />
                        ) : (
                          <ChevronRight className='h-4 w-4 text-green-400' />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {type === 'gaming' && (
            <div className='space-y-4'>
              {[
                {
                  title: 'Daily Betting Limit',
                  subtitle: 'Set maximum daily bet amount',
                  toggle: true,
                  checked: true
                },
                {
                  title: 'Weekly Betting Limit',
                  subtitle: 'Set maximum weekly bet amount',
                  toggle: true,
                  checked: false
                },
                {
                  title: 'Auto Cash Out',
                  subtitle: 'Automatically cash out at profit',
                  toggle: true,
                  checked: true
                },
                {
                  title: 'Responsible Gaming',
                  subtitle: 'Set limits and controls',
                  toggle: false
                }
              ].map((item, index) => (
                <Card
                  key={index}
                  className='border-green-800/20 bg-[#0a1a0a]/50'
                >
                  <CardContent className='p-4'>
                    <div className='flex items-center justify-between'>
                      <div>
                        <p className='font-medium text-white'>{item.title}</p>
                        <p className='text-sm text-green-300/70'>
                          {item.subtitle}
                        </p>
                      </div>
                      {item.toggle ? (
                        <Switch
                          defaultChecked={item.checked}
                          className='data-[state=checked]:bg-green-600'
                        />
                      ) : (
                        <ChevronRight className='h-4 w-4 text-green-400' />
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {type === 'billing' && (
            <div className='space-y-6'>
              <Card className='border-green-700/30 bg-gradient-to-br from-green-900/30 to-green-800/20'>
                <CardContent className='p-6'>
                  <div className='mb-3 flex items-center justify-between'>
                    <p className='font-semibold text-white'>Pro Plan</p>
                    <Badge className='bg-green-600 text-white'>Active</Badge>
                  </div>
                  <p className='text-sm text-green-300'>$19.99/month</p>
                  <p className='text-xs text-green-400/70'>
                    Next billing: Jan 15, 2024
                  </p>
                </CardContent>
              </Card>

              <div className='space-y-4'>
                {[
                  { title: 'Payment Method', subtitle: '•••• •••• •••• 4242' },
                  { title: 'Billing History', subtitle: 'View past invoices' },
                  {
                    title: 'Cancel Subscription',
                    subtitle: 'End your subscription'
                  }
                ].map((item, index) => (
                  <Card
                    key={index}
                    className='border-green-800/20 bg-[#0a1a0a]/50'
                  >
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='font-medium text-white'>{item.title}</p>
                          <p className='text-sm text-green-300/70'>
                            {item.subtitle}
                          </p>
                        </div>
                        <ChevronRight className='h-4 w-4 text-green-400' />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Agent-specific views */}
          {type === 'agent-dashboard' && (
            <div className='space-y-4'>
              <Card className='border-blue-700/30 bg-gradient-to-br from-blue-900/30 to-blue-800/20'>
                <CardContent className='p-6'>
                  <div className='mb-3 flex items-center justify-between'>
                    <p className='font-semibold text-white'>
                      Agent Performance
                    </p>
                    <Badge className='bg-blue-600 text-white'>Active</Badge>
                  </div>
                  <p className='text-sm text-blue-300'>45 Active Users</p>
                  <p className='text-xs text-blue-400/70'>
                    $12.5K Total Revenue
                  </p>
                </CardContent>
              </Card>

              <div className='space-y-4'>
                {[
                  { title: 'User Management', subtitle: 'Manage your users' },
                  { title: 'Reports', subtitle: 'Generate reports' },
                  {
                    title: 'Support Tickets',
                    subtitle: 'Handle support requests'
                  }
                ].map((item, index) => (
                  <Card
                    key={index}
                    className='border-blue-800/20 bg-[#0a1a0a]/50'
                  >
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='font-medium text-white'>{item.title}</p>
                          <p className='text-sm text-blue-300/70'>
                            {item.subtitle}
                          </p>
                        </div>
                        <ChevronRight className='h-4 w-4 text-blue-400' />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {type === 'user-management' && (
            <div className='space-y-4'>
              <Card className='border-blue-800/20 bg-[#0a1a0a]/50'>
                <CardContent className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='font-medium text-white'>Total Users</p>
                      <p className='text-sm text-blue-300/70'>
                        45 Active Users
                      </p>
                    </div>
                    <Badge className='bg-blue-600 text-white'>45</Badge>
                  </div>
                </CardContent>
              </Card>

              <div className='space-y-4'>
                {[
                  { title: 'Active Users', subtitle: 'View active users' },
                  {
                    title: 'Pending Users',
                    subtitle: 'Users awaiting approval'
                  },
                  { title: 'User Reports', subtitle: 'User activity reports' }
                ].map((item, index) => (
                  <Card
                    key={index}
                    className='border-blue-800/20 bg-[#0a1a0a]/50'
                  >
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='font-medium text-white'>{item.title}</p>
                          <p className='text-sm text-blue-300/70'>
                            {item.subtitle}
                          </p>
                        </div>
                        <ChevronRight className='h-4 w-4 text-blue-400' />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {type === 'reports' && (
            <div className='space-y-4'>
              <Card className='border-purple-800/20 bg-[#0a1a0a]/50'>
                <CardContent className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='font-medium text-white'>Report Center</p>
                      <p className='text-sm text-purple-300/70'>
                        Generate and view reports
                      </p>
                    </div>
                    <Badge className='bg-purple-600 text-white'>Reports</Badge>
                  </div>
                </CardContent>
              </Card>

              <div className='space-y-4'>
                {[
                  {
                    title: 'Revenue Report',
                    subtitle: 'Monthly revenue summary'
                  },
                  { title: 'User Activity', subtitle: 'User activity report' },
                  { title: 'Performance Report', subtitle: 'Agent performance' }
                ].map((item, index) => (
                  <Card
                    key={index}
                    className='border-purple-800/20 bg-[#0a1a0a]/50'
                  >
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='font-medium text-white'>{item.title}</p>
                          <p className='text-sm text-purple-300/70'>
                            {item.subtitle}
                          </p>
                        </div>
                        <ChevronRight className='h-4 w-4 text-purple-400' />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {type === 'support-tickets' && (
            <div className='space-y-4'>
              <Card className='border-orange-800/20 bg-[#0a1a0a]/50'>
                <CardContent className='p-4'>
                  <div className='flex items-center justify-between'>
                    <div>
                      <p className='font-medium text-white'>Support Center</p>
                      <p className='text-sm text-orange-300/70'>
                        Handle support requests
                      </p>
                    </div>
                    <Badge className='bg-orange-600 text-white'>5 Open</Badge>
                  </div>
                </CardContent>
              </Card>

              <div className='space-y-4'>
                {[
                  { title: 'Open Tickets', subtitle: '5 tickets pending' },
                  {
                    title: 'Resolved Tickets',
                    subtitle: '12 tickets resolved'
                  },
                  {
                    title: 'Create Ticket',
                    subtitle: 'Create new support ticket'
                  }
                ].map((item, index) => (
                  <Card
                    key={index}
                    className='border-orange-800/20 bg-[#0a1a0a]/50'
                  >
                    <CardContent className='p-4'>
                      <div className='flex items-center justify-between'>
                        <div>
                          <p className='font-medium text-white'>{item.title}</p>
                          <p className='text-sm text-orange-300/70'>
                            {item.subtitle}
                          </p>
                        </div>
                        <ChevronRight className='h-4 w-4 text-orange-400' />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className='flex flex-col pb-3'>
      {/* Main Content */}
      <div className='flex-1 overflow-hidden'>
        {currentView === 'main'
          ? renderMainView()
          : renderDetailView(currentView)}
      </div>
    </div>
  );
}
