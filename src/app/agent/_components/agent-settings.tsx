'use client';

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
import { IconBell, IconLock, IconShield, IconUser } from '@tabler/icons-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface AgentSettingsProps {
  agentId: string;
}

export default function AgentSettings({ agentId }: AgentSettingsProps) {
  const [notifications, setNotifications] = useState({
    email: true,
    sms: false,
    push: true
  });
  const [security, setSecurity] = useState({
    twoFactor: false,
    sessionTimeout: 30
  });
  const handleNotificationChange = (type: string, value: boolean) => {
    setNotifications((prev) => ({
      ...prev,
      [type]: value
    }));
    toast.success(`${type} notifications ${value ? 'enabled' : 'disabled'}`);
  };
  const handleSecurityChange = (type: string, value: boolean | number) => {
    setSecurity((prev) => ({
      ...prev,
      [type]: value
    }));
    toast.success('Security settings updated');
  };

  return (
    <div className='space-y-6'>
      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconBell className='h-5 w-5' />
            Notifications
          </CardTitle>
          <CardDescription>
            Manage your notification preferences
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex items-center justify-between'>
            <div>
              <Label htmlFor='email-notifications'>Email Notifications</Label>
              <p className='text-sm text-gray-500'>
                Receive notifications via email
              </p>
            </div>
            <Switch
              id='email-notifications'
              checked={notifications.email}
              onCheckedChange={(value) =>
                handleNotificationChange('email', value)
              }
            />
          </div>

          <div className='flex items-center justify-between'>
            <div>
              <Label htmlFor='sms-notifications'>SMS Notifications</Label>
              <p className='text-sm text-gray-500'>
                Receive notifications via SMS
              </p>
            </div>
            <Switch
              id='sms-notifications'
              checked={notifications.sms}
              onCheckedChange={(value) =>
                handleNotificationChange('sms', value)
              }
            />
          </div>

          <div className='flex items-center justify-between'>
            <div>
              <Label htmlFor='push-notifications'>Push Notifications</Label>
              <p className='text-sm text-gray-500'>
                Receive push notifications in browser
              </p>
            </div>
            <Switch
              id='push-notifications'
              checked={notifications.push}
              onCheckedChange={(value) =>
                handleNotificationChange('push', value)
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconShield className='h-5 w-5' />
            Security
          </CardTitle>
          <CardDescription>
            Manage your account security settings
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex items-center justify-between'>
            <div>
              <Label htmlFor='two-factor'>Two-Factor Authentication</Label>
              <p className='text-sm text-gray-500'>
                Add an extra layer of security to your account
              </p>
            </div>
            <Switch
              id='two-factor'
              checked={security.twoFactor}
              onCheckedChange={(value) =>
                handleSecurityChange('twoFactor', value)
              }
            />
          </div>

          <div className='space-y-2'>
            <Label htmlFor='session-timeout'>Session Timeout (minutes)</Label>
            <Input
              id='session-timeout'
              type='number'
              value={security.sessionTimeout}
              onChange={(e) =>
                handleSecurityChange('sessionTimeout', parseInt(e.target.value))
              }
              min={5}
              max={120}
              className='w-32'
            />
            <p className='text-sm text-gray-500'>
              Automatically log out after inactivity
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Account */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconUser className='h-5 w-5' />
            Account
          </CardTitle>
          <CardDescription>Manage your account information</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='space-y-2'>
            <Label htmlFor='agent-id'>Agent ID</Label>
            <Input
              id='agent-id'
              value={agentId}
              readOnly
              className='bg-gray-50'
            />
            <p className='text-sm text-gray-500'>
              Your unique agent identifier
            </p>
          </div>

          <div className='pt-4'>
            <Button variant='outline' className='w-full'>
              <IconLock className='mr-2 h-4 w-4' />
              Change Password
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Payout Accounts */}
      {/* <PayoutAccountLists /> */}

      {/* Danger Zone */}
      <Card className='border-red-200'>
        <CardHeader>
          <CardTitle className='text-red-600'>Danger Zone</CardTitle>
          <CardDescription>
            Irreversible and destructive actions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <div>
                <h4 className='font-medium'>Deactivate Account</h4>
                <p className='text-sm text-gray-500'>
                  Temporarily deactivate your agent account
                </p>
              </div>
              <Button
                variant='outline'
                className='border-red-300 text-red-600 hover:bg-red-50'
              >
                Deactivate
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
