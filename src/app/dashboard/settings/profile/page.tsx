import { EmptyMuted } from '@/components/empty';
import { UserAvatarProfile } from '@/components/layout/user-avatar-profile';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { getMyProfile } from '@/lib/actions/user.actions';

import { UserRole } from '@prisma/client';
import {
  IconCalendar,
  IconMail,
  IconPhone,
  IconShield,
  IconUser
} from '@tabler/icons-react';
import EditProfileModal from './_components/edit-profile-modal';

export default async function ProfileViewPage() {
  const { user } = await getMyProfile();

  if (!user) {
    return (
      <EmptyMuted
        title='প্রোফাইল পাওয়া যায়নি'
        description='দুঃখিত, সিস্টেমে একটি ত্রুটি ঘটেছে অথবা আপনার প্রোফাইল লোড করা যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।'
      />
    );
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'ADMIN':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'AGENT':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'USER':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case UserRole.SUPER_ADMIN:
        return 'Super Administrator';
      case UserRole.ADMIN:
        return 'Administrator';
      case UserRole.MARKETER:
        return 'Marketer';
      case UserRole.ACCOUNTANT:
        return 'Accountant';
      case UserRole.CALL_SUPPORT:
        return 'Call Support';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className='flex w-full flex-col pb-2'>
      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        {/* Profile Card */}
        <div className='space-y-6 lg:col-span-1'>
          <Card>
            <CardHeader className='text-center'>
              <div className='flex flex-col items-center space-y-4'>
                <UserAvatarProfile
                  className='h-24 w-24'
                  showInfo={false}
                  user={user}
                />
                <div className='space-y-1'>
                  <h2 className='text-xl font-semibold'>{user.name}</h2>
                  <Badge className={getRoleBadgeColor(user.role || '')}>
                    <IconShield className='mr-1 h-3 w-3' />
                    {getRoleDisplayName(user.role || '')}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent className='space-y-3 text-center'>
              <EditProfileModal
                defaultValues={{
                  name: user.name || '',
                  email: user.email || '',
                  phone: user.phone || '',
                  profileImage: user.profileImage || ''
                }}
              />
            </CardContent>
          </Card>
          {/* add ad banner info card */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center'>
                <IconCalendar className='mr-2 size-6' />
                সাম্প্রতিক অডিট লগ
              </CardTitle>
              <CardDescription>
                আপনার সাম্প্রতিক কার্যক্রমের অডিট লগ নিচে দেখানো হয়েছে:
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='mt-2 flex flex-col gap-2'>
                {(user.auditLogs?.length > 0
                  ? user.auditLogs.slice(0, 2)
                  : []
                ).map((log: any, idx: number) => (
                  <div
                    key={idx}
                    className='border-muted bg-muted/50 hover:border-primary hover:bg-secondary flex flex-col rounded-lg border px-4 py-3 shadow-sm transition'
                  >
                    <div className='flex flex-col items-center gap-0.5 text-base font-semibold'>
                      <span className='text-sm'>
                        {log.action.length >= 25
                          ? log.action.slice(0, 25) + '...'
                          : log.action}
                      </span>
                      <span className='text-muted-foreground text-xs font-normal'>
                        {log.createdAt
                          ? new Date(log.createdAt).toDateString()
                          : 'N/A'}
                      </span>
                    </div>
                    {log.details && (
                      <div className='text-muted-foreground mt-1 text-xs italic'>
                        {log.details}
                      </div>
                    )}
                  </div>
                ))}
                {(!user.auditLogs || user.auditLogs.length === 0) && (
                  <div className='text-muted-foreground bg-muted/60 rounded py-3 text-center italic'>
                    কোনো অডিট লগ পাওয়া যায়নি।
                  </div>
                )}
                {user.auditLogs && user.auditLogs.length > 3 && (
                  <div className='pt-1 text-center'>
                    <span className='text-primary/80 text-xs'>
                      আরো অডিট লগ আছে...
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Details */}
        <div className='space-y-6 lg:col-span-2'>
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center'>
                <IconUser className='mr-2 h-5 w-5' />
                ব্যক্তিগত তথ্য
              </CardTitle>
              <CardDescription>আপনার মৌলিক প্রোফাইল তথ্য</CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <div className='space-y-2'>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Full Name
                  </label>
                  <p className='text-sm'>{user.name}</p>
                </div>
                <div className='space-y-2'>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Username
                  </label>
                  <div className='flex items-center space-x-2'>
                    <p className='text-sm'>{user.username || 'সেট করা হয়নি'}</p>
                    {/* <button
                      type='button'
                      className='bg-muted hover:bg-muted/70 inline-flex h-6 w-6 items-center justify-center rounded px-1 focus:outline-none'
                      onClick={() => {
                        if (user.username) {
                          navigator.clipboard.writeText(user.username);
                          // lucia-react-toast sonar
                          import('sonner').then(({ toast }) => {
                            toast.success('Username copied to clipboard!');
                          });
                        }
                      }}
                      title='Copy username'
                      aria-label='Copy username'
                    >
                      <Copy className='h-4 w-4' />
                    </button> */}
                  </div>
                </div>
                <div className='space-y-2'>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Email
                  </label>
                  <div className='flex items-center space-x-2'>
                    <IconMail className='text-muted-foreground h-4 w-4' />
                    <p className='text-sm'>{user.email || 'সেট করা হয়নি'}</p>
                  </div>
                </div>
                <div className='space-y-2'>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Phone
                  </label>
                  <div className='flex items-center space-x-2'>
                    <IconPhone className='text-muted-foreground h-4 w-4' />
                    <p className='text-sm'>{user.phone || 'সেট করা হয়নি'}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Information */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center'>
                <IconShield className='mr-2 h-5 w-5' />
                অ্যাকাউন্ট তথ্য
              </CardTitle>
              <CardDescription>
                আপনার অ্যাকাউন্ট অবস্থা ও অনুমতিসমূহ
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                <div className='space-y-2'>
                  <label className='text-muted-foreground text-sm font-medium'>
                    ব্যবহারকারী আইডি
                  </label>
                  <p className='font-mono text-sm'>{user.id}</p>
                </div>
                <div className='space-y-2'>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Role
                  </label>
                  <Badge
                    className={`block ${getRoleBadgeColor(user.role || '')}`}
                  >
                    {getRoleDisplayName(user.role || '')}
                  </Badge>
                </div>
                <div className='space-y-2'>
                  <label className='text-muted-foreground text-sm font-medium'>
                    অ্যাকাউন্ট স্ট্যাটাস
                  </label>
                  {user.isActive ? (
                    <Badge className='block border-green-200 bg-green-100 text-green-800'>
                      Active
                    </Badge>
                  ) : (
                    <Badge className='block border-red-200 bg-red-100 text-red-800'>
                      Inactive
                    </Badge>
                  )}
                </div>
                <div className='space-y-2'>
                  <label className='text-muted-foreground text-sm font-medium'>
                    সর্বশেষ লগইন
                  </label>
                  <div className='flex items-center space-x-2'>
                    <IconCalendar className='text-muted-foreground size-6' />
                    <p className='text-sm'>Recent Login</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>দ্রুত কার্যক্রম</CardTitle>
              <CardDescription>
                সাধারণ প্রোফাইল ব্যবস্থাপনা কার্যক্রম
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className='flex flex-wrap gap-2'>
                <Button
                  variant='outline'
                  className='w-fit cursor-pointer justify-start'
                >
                  <IconShield className='mr-2 h-4 w-4' />
                  পাসওয়ার্ড পরিবর্তন করুন
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
