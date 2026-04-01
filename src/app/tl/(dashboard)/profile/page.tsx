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
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  IconUser,
  IconMail,
  IconPhone,
  IconEdit,
  IconShield,
  IconCopy,
  IconCheck
} from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import { useState } from 'react';
import { copyToClipboard } from '@/lib/copy';
import { toast } from 'sonner';

export default function TLProfilePage() {
  const { data: session } = useSession();
  const [copiedCode, setCopiedCode] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const tlCode = session?.user?.username?.toUpperCase() || 'TL001';

  const handleCopyCode = async () => {
    await copyToClipboard(tlCode);
    setCopiedCode(true);
    toast.success('TL Code copied!');
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div>
        <h1 className='text-2xl font-bold text-slate-900'>Profile</h1>
        <p className='text-slate-500'>Manage your account information</p>
      </div>

      <div className='grid gap-6 lg:grid-cols-3'>
        {/* Profile Card */}
        <Card className='border-slate-200 lg:col-span-1'>
          <CardContent className='flex flex-col items-center p-6'>
            <div className='relative'>
              <Avatar className='h-24 w-24'>
                <AvatarFallback className='bg-emerald-100 text-2xl font-bold text-emerald-700'>
                  {session?.user?.name?.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <span className='absolute right-1 bottom-1 h-4 w-4 rounded-full border-2 border-white bg-emerald-500' />
            </div>
            <h2 className='mt-4 text-xl font-semibold text-slate-900'>
              {session?.user?.name}
            </h2>
            <p className='text-slate-500'>@{session?.user?.username}</p>
            <div className='mt-3 flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1'>
              <IconShield className='h-4 w-4 text-emerald-600' />
              <span className='text-sm font-medium text-emerald-700'>
                Team Leader
              </span>
            </div>

            <Separator className='my-6' />

            {/* TL Code */}
            <div className='w-full'>
              <Label className='text-sm text-slate-500'>Your TL Code</Label>
              <div className='mt-2 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 p-3'>
                <span className='font-mono text-xl font-bold text-emerald-700'>
                  {tlCode}
                </span>
                <Button
                  variant='ghost'
                  size='sm'
                  className='text-emerald-600 hover:text-emerald-700'
                  onClick={handleCopyCode}
                >
                  {copiedCode ? (
                    <IconCheck className='h-4 w-4' />
                  ) : (
                    <IconCopy className='h-4 w-4' />
                  )}
                </Button>
              </div>
              <p className='mt-2 text-xs text-slate-500'>
                Share this code with managers applying to join your team
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Profile Details */}
        <Card className='border-slate-200 lg:col-span-2'>
          <CardHeader className='flex flex-row items-center justify-between'>
            <div>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>Your personal details</CardDescription>
            </div>
            <Button
              variant='outline'
              size='sm'
              onClick={() => setIsEditing(!isEditing)}
            >
              <IconEdit className='mr-2 h-4 w-4' />
              {isEditing ? 'Cancel' : 'Edit'}
            </Button>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='grid gap-4 md:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='name'>Full Name</Label>
                <div className='flex items-center gap-2'>
                  <IconUser className='h-4 w-4 text-slate-400' />
                  <Input
                    id='name'
                    defaultValue={session?.user?.name || ''}
                    disabled={!isEditing}
                    className={!isEditing ? 'bg-slate-50' : ''}
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='username'>Username</Label>
                <div className='flex items-center gap-2'>
                  <span className='text-slate-400'>@</span>
                  <Input
                    id='username'
                    defaultValue={session?.user?.username || ''}
                    disabled
                    className='bg-slate-50'
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='email'>Email</Label>
                <div className='flex items-center gap-2'>
                  <IconMail className='h-4 w-4 text-slate-400' />
                  <Input
                    id='email'
                    type='email'
                    defaultValue={session?.user?.email || ''}
                    disabled={!isEditing}
                    className={!isEditing ? 'bg-slate-50' : ''}
                  />
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor='phone'>Phone</Label>
                <div className='flex items-center gap-2'>
                  <IconPhone className='h-4 w-4 text-slate-400' />
                  <Input
                    id='phone'
                    type='tel'
                    placeholder='+91 XXXXX XXXXX'
                    disabled={!isEditing}
                    className={!isEditing ? 'bg-slate-50' : ''}
                  />
                </div>
              </div>
            </div>

            {isEditing && (
              <div className='flex justify-end gap-2'>
                <Button variant='outline' onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button className='bg-emerald-600 hover:bg-emerald-700'>
                  Save Changes
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Account Stats */}
        <Card className='border-slate-200 lg:col-span-3'>
          <CardHeader>
            <CardTitle>Account Statistics</CardTitle>
            <CardDescription>Your account performance overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-4'>
              <div className='rounded-lg bg-slate-50 p-4 text-center'>
                <p className='text-2xl font-bold text-slate-900'>5</p>
                <p className='text-sm text-slate-500'>Total Managers</p>
              </div>
              <div className='rounded-lg bg-slate-50 p-4 text-center'>
                <p className='text-2xl font-bold text-slate-900'>23</p>
                <p className='text-sm text-slate-500'>Total Affiliates</p>
              </div>
              <div className='rounded-lg bg-slate-50 p-4 text-center'>
                <p className='text-2xl font-bold text-slate-900'>156</p>
                <p className='text-sm text-slate-500'>Total Referrals</p>
              </div>
              <div className='rounded-lg bg-slate-50 p-4 text-center'>
                <p className='text-2xl font-bold text-emerald-600'>$45,000</p>
                <p className='text-sm text-slate-500'>Total Earnings</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
