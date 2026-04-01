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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { getTLUsers, toggleUserStatusByTL } from '@/lib/actions/tl.actions';
import {
  IconCash,
  IconLoader2,
  IconLock,
  IconLockOpen,
  IconSearch,
  IconUsers
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface TLUser {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  balance: number;
  referredBy: string;
  referredByType: string;
  promoCode: string;
  registeredAt: string;
}

export default function TLUsersPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<TLUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      setLoading(true);
      const result = await getTLUsers();
      setUsers(result);
    } catch (error) {
      console.error('Failed to load users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }

  const filteredUsers = users.filter((user) => {
    const q = searchQuery.toLowerCase();
    return (
      user.name.toLowerCase().includes(q) ||
      user.username.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      (user.phone || '').includes(q)
    );
  });

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.isActive).length;
  const blockedUsers = users.filter((u) => !u.isActive).length;
  const totalBalance = users.reduce((sum, u) => sum + u.balance, 0);

  async function handleToggle(userId: string) {
    setTogglingId(userId);
    try {
      const result = await toggleUserStatusByTL(userId);
      if (result.success) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId
              ? { ...u, isActive: result.newStatus ?? !u.isActive }
              : u
          )
        );
        toast.success(
          `User ${result.newStatus ? 'unblocked' : 'blocked'} successfully`
        );
      } else {
        toast.error(result.error || 'Failed to update status');
      }
    } catch {
      toast.error('Failed to update status');
    } finally {
      setTogglingId(null);
    }
  }

  if (loading) {
    return (
      <div className='flex h-96 items-center justify-center'>
        <IconLoader2 className='h-8 w-8 animate-spin text-emerald-600' />
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div>
        <h1 className='text-2xl font-bold text-slate-900'>Users</h1>
        <p className='text-slate-500'>All referred users in your network</p>
      </div>

      {/* Stats */}
      <div className='grid gap-4 md:grid-cols-4'>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100'>
              <IconUsers className='h-6 w-6 text-blue-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>{totalUsers}</p>
              <p className='text-sm text-slate-500'>Total Users</p>
            </div>
          </CardContent>
        </Card>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-100'>
              <IconLockOpen className='h-6 w-6 text-emerald-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>{activeUsers}</p>
              <p className='text-sm text-slate-500'>Active</p>
            </div>
          </CardContent>
        </Card>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-red-100'>
              <IconLock className='h-6 w-6 text-red-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>
                {blockedUsers}
              </p>
              <p className='text-sm text-slate-500'>Blocked</p>
            </div>
          </CardContent>
        </Card>
        <Card className='border-slate-200'>
          <CardContent className='flex items-center gap-4 p-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-lg bg-amber-100'>
              <IconCash className='h-6 w-6 text-amber-600' />
            </div>
            <div>
              <p className='text-2xl font-bold text-slate-900'>
                ৳{totalBalance.toLocaleString()}
              </p>
              <p className='text-sm text-slate-500'>Total Balance</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card className='border-slate-200'>
        <CardHeader>
          <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
            <div>
              <CardTitle className='text-lg text-slate-900'>
                All Users
              </CardTitle>
              <CardDescription>
                Referred users across your network
              </CardDescription>
            </div>
            <div className='relative w-full sm:w-72'>
              <IconSearch className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400' />
              <Input
                placeholder='Search users...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='pl-9'
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Referred By</TableHead>
                  <TableHead className='text-right'>Balance</TableHead>
                  <TableHead className='text-center'>Status</TableHead>
                  <TableHead className='text-center'>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className='flex items-center gap-3'>
                          <div className='flex h-9 w-9 items-center justify-center rounded-full bg-slate-100'>
                            <span className='text-sm font-semibold text-slate-600'>
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className='font-medium text-slate-900'>
                              {user.name}
                            </p>
                            <p className='text-xs text-slate-500'>
                              @{user.username}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className='text-sm text-slate-600'>{user.email}</p>
                          {user.phone && (
                            <p className='text-xs text-slate-400'>
                              {user.phone}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className='text-sm text-slate-700'>
                            {user.referredBy}
                          </p>
                          <Badge
                            variant='outline'
                            className='mt-0.5 text-[10px]'
                          >
                            {user.referredByType}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className='text-right'>
                        <span className='font-medium text-emerald-600'>
                          ৳{user.balance.toLocaleString()}
                        </span>
                      </TableCell>
                      <TableCell className='text-center'>
                        <Badge
                          variant={user.isActive ? 'default' : 'secondary'}
                          className={
                            user.isActive
                              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-red-100 text-red-700 hover:bg-red-100'
                          }
                        >
                          {user.isActive ? 'Active' : 'Blocked'}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-center'>
                        <Button
                          variant='outline'
                          size='sm'
                          disabled={togglingId === user.id}
                          className={
                            user.isActive
                              ? 'h-7 border-red-200 text-xs text-red-600 hover:bg-red-50'
                              : 'h-7 border-emerald-200 text-xs text-emerald-600 hover:bg-emerald-50'
                          }
                          onClick={() => handleToggle(user.id)}
                        >
                          {togglingId === user.id ? (
                            <IconLoader2 className='h-3 w-3 animate-spin' />
                          ) : user.isActive ? (
                            <>
                              <IconLock className='mr-1 h-3 w-3' />
                              Block
                            </>
                          ) : (
                            <>
                              <IconLockOpen className='mr-1 h-3 w-3' />
                              Unblock
                            </>
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className='h-24 text-center text-slate-500'
                    >
                      No users found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
