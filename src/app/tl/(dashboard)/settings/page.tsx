'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  IconBell,
  IconLock,
  IconMail,
  IconDeviceMobile,
  IconPalette
} from '@tabler/icons-react';
import { useState } from 'react';
import { toast } from 'sonner';

export default function TLSettingsPage() {
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    newApplication: true,
    newReferral: true,
    commissionPaid: true
  });

  const handlePasswordChange = () => {
    toast.success('Password change functionality coming soon');
  };

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div>
        <h1 className='text-2xl font-bold text-slate-900'>Settings</h1>
        <p className='text-slate-500'>Manage your account preferences</p>
      </div>

      {/* Notifications */}
      <Card className='border-slate-200'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconBell className='h-5 w-5 text-slate-500' />
            Notifications
          </CardTitle>
          <CardDescription>
            Configure how you receive notifications
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-6'>
          <div className='space-y-4'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <IconMail className='h-5 w-5 text-slate-400' />
                <div>
                  <p className='font-medium text-slate-900'>
                    Email Notifications
                  </p>
                  <p className='text-sm text-slate-500'>
                    Receive updates via email
                  </p>
                </div>
              </div>
              <Switch
                checked={notifications.email}
                onCheckedChange={(checked) =>
                  setNotifications((prev) => ({ ...prev, email: checked }))
                }
              />
            </div>

            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <IconDeviceMobile className='h-5 w-5 text-slate-400' />
                <div>
                  <p className='font-medium text-slate-900'>
                    Push Notifications
                  </p>
                  <p className='text-sm text-slate-500'>
                    Receive push notifications
                  </p>
                </div>
              </div>
              <Switch
                checked={notifications.push}
                onCheckedChange={(checked) =>
                  setNotifications((prev) => ({ ...prev, push: checked }))
                }
              />
            </div>
          </div>

          <Separator />

          <div className='space-y-4'>
            <p className='text-sm font-medium text-slate-700'>
              Notification Events
            </p>

            <div className='flex items-center justify-between'>
              <div>
                <p className='font-medium text-slate-900'>
                  New Manager Applications
                </p>
                <p className='text-sm text-slate-500'>
                  When someone applies to be a manager
                </p>
              </div>
              <Switch
                checked={notifications.newApplication}
                onCheckedChange={(checked) =>
                  setNotifications((prev) => ({
                    ...prev,
                    newApplication: checked
                  }))
                }
              />
            </div>

            <div className='flex items-center justify-between'>
              <div>
                <p className='font-medium text-slate-900'>New Referrals</p>
                <p className='text-sm text-slate-500'>
                  When your team gets a new referral
                </p>
              </div>
              <Switch
                checked={notifications.newReferral}
                onCheckedChange={(checked) =>
                  setNotifications((prev) => ({
                    ...prev,
                    newReferral: checked
                  }))
                }
              />
            </div>

            <div className='flex items-center justify-between'>
              <div>
                <p className='font-medium text-slate-900'>
                  Commission Payments
                </p>
                <p className='text-sm text-slate-500'>
                  When commission is credited
                </p>
              </div>
              <Switch
                checked={notifications.commissionPaid}
                onCheckedChange={(checked) =>
                  setNotifications((prev) => ({
                    ...prev,
                    commissionPaid: checked
                  }))
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className='border-slate-200'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconLock className='h-5 w-5 text-slate-500' />
            Security
          </CardTitle>
          <CardDescription>Manage your account security</CardDescription>
        </CardHeader>
        <CardContent className='space-y-6'>
          <div className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='current-password'>Current Password</Label>
              <Input
                id='current-password'
                type='password'
                placeholder='Enter current password'
              />
            </div>
            <div className='grid gap-4 md:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='new-password'>New Password</Label>
                <Input
                  id='new-password'
                  type='password'
                  placeholder='Enter new password'
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='confirm-password'>Confirm Password</Label>
                <Input
                  id='confirm-password'
                  type='password'
                  placeholder='Confirm new password'
                />
              </div>
            </div>
            <Button onClick={handlePasswordChange}>Change Password</Button>
          </div>

          <Separator />

          <div>
            <h4 className='font-medium text-slate-900'>
              Two-Factor Authentication
            </h4>
            <p className='mt-1 text-sm text-slate-500'>
              Add an extra layer of security to your account
            </p>
            <Button variant='outline' className='mt-4'>
              Enable 2FA
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card className='border-slate-200'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconPalette className='h-5 w-5 text-slate-500' />
            Preferences
          </CardTitle>
          <CardDescription>Customize your experience</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='font-medium text-slate-900'>Dark Mode</p>
              <p className='text-sm text-slate-500'>Toggle dark mode theme</p>
            </div>
            <Switch />
          </div>

          <div className='flex items-center justify-between'>
            <div>
              <p className='font-medium text-slate-900'>Compact View</p>
              <p className='text-sm text-slate-500'>
                Show more content with less spacing
              </p>
            </div>
            <Switch />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className='flex justify-end'>
        <Button
          className='bg-emerald-600 hover:bg-emerald-700'
          onClick={() => toast.success('Settings saved successfully')}
        >
          Save All Settings
        </Button>
      </div>
    </div>
  );
}
