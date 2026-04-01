'use client';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { IconBell, IconLogout, IconUserCircle } from '@tabler/icons-react';
import { signOut } from 'auth';
import Link from 'next/link';
import { UserAvatarProfile } from './user-avatar-profile';

export function UserNav({ user }: { user: any }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='relative h-8 w-8 rounded-full'>
          <UserAvatarProfile user={user} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className='w-56'
        align='end'
        sideOffset={10}
        forceMount
      >
        <DropdownMenuLabel className='font-normal'>
          <div className='py-1.5'>
            {user && (
              <UserAvatarProfile
                className='h-8 w-8 rounded-lg'
                showInfo
                user={user}
              />
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <Link href='/dashboard/settings/profile'>
            <DropdownMenuItem>
              <IconUserCircle className='mr-2 h-4 w-4' />
              Profile
            </DropdownMenuItem>
          </Link>
          <Link href='/dashboard/settings/notifications'>
            <DropdownMenuItem>
              <IconBell className='mr-2 h-4 w-4' />
              Notifications
            </DropdownMenuItem>
          </Link>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => signOut({ redirectTo: '/auth/login' })}
        >
          <IconLogout className='mr-2 h-4 w-4' />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
