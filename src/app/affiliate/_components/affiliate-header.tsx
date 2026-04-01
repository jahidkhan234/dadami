'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { signOut } from 'next-auth/react';

type AffiliateHeaderProps = {
  userName: string | null;
  userImage: string | null;
  status: string;
  rightActions?: React.ReactNode;
};

export function AffiliateHeader({
  userName,
  userImage,
  status,
  rightActions
}: AffiliateHeaderProps) {
  return (
    <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
      <div className='flex min-w-0 items-center gap-3'>
        <Avatar className='h-10 w-10'>
          <AvatarImage src={userImage ?? undefined} alt='' />
          <AvatarFallback className='bg-emerald-500/20 text-emerald-600'>
            {(userName ?? 'A').slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className='min-w-0'>
          <div className='font-semibold'>{userName}</div>
          <div className='flex items-center gap-2'>
            <Badge variant={status === 'ACTIVE' ? 'default' : 'secondary'}>
              {status}
            </Badge>
            <span className='text-muted-foreground text-xs'>
              Affiliate Dashboard
            </span>
          </div>
        </div>
      </div>
      <div className='flex flex-wrap gap-2'>
        {rightActions}
        <Button
          variant='destructive'
          size='sm'
          onClick={() => signOut({ callbackUrl: '/auth/login' })}
        >
          <LogOut className='mr-2 h-4 w-4' />
          Logout
        </Button>
      </div>
    </div>
  );
}
