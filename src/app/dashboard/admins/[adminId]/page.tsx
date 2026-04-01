import PageContainer from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAdminById } from '@/lib/actions/admin.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import {
  IconCalendar,
  IconEdit,
  IconMail,
  IconPhone,
  IconShield,
  IconWallet
} from '@tabler/icons-react';
import { auth } from 'auth';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

type AdminDetailsPageProps = {
  params: {
    adminId: string;
  };
};

export const metadata = {
  title: 'Dashboard: Admin Details',
  description: 'View administrator details'
};

export default async function AdminDetailsPage({
  params
}: AdminDetailsPageProps) {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow SUPER_ADMIN to view admin details
  if (!hasRole(user, [UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const result = await getAdminById(params.adminId);
  if (!result.success || !result.admin) {
    notFound();
  }

  const admin = result.admin;

  const roleColors = {
    [UserRole.SUPER_ADMIN]:
      'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300 border-purple-300',
    [UserRole.ADMIN]:
      'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 border-red-300',
    [UserRole.ACCOUNTANT]:
      'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300 border-blue-300',
    [UserRole.MARKETER]:
      'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 border-green-300',
    [UserRole.AGENT]:
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300 border-yellow-300',
    [UserRole.USER]:
      'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300 border-gray-300'
  };

  const roleIcons = {
    [UserRole.SUPER_ADMIN]: '👑',
    [UserRole.ADMIN]: '🛡️',
    [UserRole.ACCOUNTANT]: '📊',
    [UserRole.MARKETER]: '📈',
    [UserRole.AGENT]: '🎯',
    [UserRole.USER]: '👤'
  };

  return (
    <PageContainer>
      <div className='w-full space-y-4'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center space-x-4'>
            <div className='bg-primary/10 flex h-12 w-12 items-center justify-center rounded-full'>
              <IconShield className='text-primary h-6 w-6' />
            </div>
            <div>
              <h1 className='text-2xl font-bold'>{admin.name}</h1>
              <p className='text-muted-foreground'>@{admin.username}</p>
            </div>
          </div>
          <Link href={`/dashboard/admins/${admin.id}/edit`}>
            <Button>
              <IconEdit className='mr-2 h-4 w-4' />
              Edit Admin
            </Button>
          </Link>
        </div>

        <div className='grid gap-6 md:grid-cols-2'>
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <IconShield className='h-5 w-5' />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Role</span>
                <Badge
                  variant='outline'
                  className={`capitalize ${roleColors[admin.role]}`}
                >
                  <span className='mr-1'>{roleIcons[admin.role]}</span>
                  {admin.role.replace(/_/g, ' ').toLowerCase()}
                </Badge>
              </div>

              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Status</span>
                <Badge
                  variant='outline'
                  className={
                    admin.isActive
                      ? 'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-950 dark:text-green-400'
                      : 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-400'
                  }
                >
                  {admin.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>

              <div className='flex items-center justify-between'>
                <span className='text-muted-foreground'>Currency</span>
                <span className='font-medium'>{admin.currency || 'BDT'}</span>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <IconMail className='h-5 w-5' />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='flex items-center space-x-3'>
                <IconMail className='text-muted-foreground h-4 w-4' />
                <span className='font-mono text-sm'>{admin.email}</span>
              </div>

              {admin.phone && (
                <div className='flex items-center space-x-3'>
                  <IconPhone className='text-muted-foreground h-4 w-4' />
                  <span>{admin.phone}</span>
                </div>
              )}

              <div className='flex items-center space-x-3'>
                <IconCalendar className='text-muted-foreground h-4 w-4' />
                <div className='flex flex-col'>
                  <span className='text-sm'>
                    Joined {new Date(admin.createdAt).toLocaleDateString()}
                  </span>
                  <span className='text-muted-foreground text-xs'>
                    Last updated{' '}
                    {new Date(admin.updatedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Wallet Information */}
          {admin.wallet && (
            <Card className='md:col-span-2'>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'>
                  <IconWallet className='h-5 w-5' />
                  Wallet Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground'>Balance</span>
                  <span className='text-2xl font-bold'>
                    {admin.currency === 'BDT'
                      ? '৳'
                      : admin.currency === 'USD'
                        ? '$'
                        : ''}
                    {admin.wallet.balance.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </span>
                </div>
                <div className='mt-2 flex items-center justify-between'>
                  <span className='text-muted-foreground'>Status</span>
                  <Badge variant='outline'>{admin.wallet.status}</Badge>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </PageContainer>
  );
}
