'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  IconBan,
  IconCheck,
  IconEdit,
  IconSearch,
  IconTrash,
  IconUserPlus,
  IconWallet
} from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string;
  role: 'USER' | 'AGENT' | 'ADMIN' | 'SUPER_ADMIN' | 'MARKETER' | 'ACCOUNTANT';
  isActive: boolean;
  profileImage?: string;
  currency: 'BDT' | 'USD';
  wallet?: {
    balance: number;
    status: 'ACTIVE' | 'FROZEN' | 'CLOSED' | 'SUSPENDED';
  };
  createdAt: string;
  lastLogin?: string;
}

const UserManagementPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // Mock data - replace with actual API calls
  useEffect(() => {
    const mockUsers: User[] = [
      {
        id: '1',
        name: 'John Doe',
        username: 'johndoe',
        email: 'john@example.com',
        phone: '+8801712345678',
        role: 'USER',
        isActive: true,
        currency: 'BDT',
        wallet: { balance: 5000, status: 'ACTIVE' },
        createdAt: '2024-01-01T00:00:00Z',
        lastLogin: '2024-01-15T10:30:00Z'
      },
      {
        id: '2',
        name: 'Agent Smith',
        username: 'agentsmith',
        email: 'agent@example.com',
        phone: '+8801712345679',
        role: 'AGENT',
        isActive: true,
        currency: 'BDT',
        wallet: { balance: 25000, status: 'ACTIVE' },
        createdAt: '2024-01-02T00:00:00Z',
        lastLogin: '2024-01-15T09:15:00Z'
      },
      {
        id: '3',
        name: 'Admin User',
        username: 'admin',
        email: 'admin@example.com',
        phone: '+8801712345680',
        role: 'ADMIN',
        isActive: true,
        currency: 'BDT',
        createdAt: '2024-01-01T00:00:00Z',
        lastLogin: '2024-01-15T11:00:00Z'
      },
      {
        id: '4',
        name: 'Suspended User',
        username: 'suspended',
        email: 'suspended@example.com',
        phone: '+8801712345681',
        role: 'USER',
        isActive: false,
        currency: 'BDT',
        wallet: { balance: 0, status: 'SUSPENDED' },
        createdAt: '2024-01-03T00:00:00Z'
      }
    ];
    setUsers(mockUsers);
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && user.isActive) ||
      (statusFilter === 'inactive' && !user.isActive);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleToggleUserStatus = async (userId: string) => {
    setLoading(true);
    try {
      // API call to toggle user status
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId ? { ...user, isActive: !user.isActive } : user
        )
      );
      toast.success('User status updated successfully');
    } catch (error) {
      toast.error('Failed to update user status');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    setLoading(true);
    try {
      // API call to delete user
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setUsers((prev) => prev.filter((user) => user.id !== userId));
      toast.success('User deleted successfully');
    } catch (error) {
      toast.error('Failed to delete user');
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    const colors = {
      USER: 'bg-blue-100 text-blue-800',
      AGENT: 'bg-green-100 text-green-800',
      ADMIN: 'bg-red-100 text-red-800',
      SUPER_ADMIN: 'bg-purple-100 text-purple-800',
      MARKETER: 'bg-yellow-100 text-yellow-800',
      ACCOUNTANT: 'bg-orange-100 text-orange-800'
    };
    return colors[role as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800';
  };

  const getWalletStatusColor = (status: string) => {
    const colors = {
      ACTIVE: 'bg-green-100 text-green-800',
      FROZEN: 'bg-yellow-100 text-yellow-800',
      CLOSED: 'bg-red-100 text-red-800',
      SUSPENDED: 'bg-orange-100 text-orange-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h2 className='text-2xl font-bold'>User Management</h2>
          <p className='text-muted-foreground'>
            Manage users, roles, and permissions
          </p>
        </div>
        <Button>
          <IconUserPlus className='mr-2 h-4 w-4' />
          Add User
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className='pt-6'>
          <div className='flex flex-col gap-4 md:flex-row'>
            <div className='flex-1'>
              <div className='relative'>
                <IconSearch className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
                <Input
                  placeholder='Search users...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='pl-10'
                />
              </div>
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className='w-full md:w-48'>
                <SelectValue placeholder='Filter by role' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Roles</SelectItem>
                <SelectItem value='USER'>Users</SelectItem>
                <SelectItem value='AGENT'>Agents</SelectItem>
                <SelectItem value='ADMIN'>Admins</SelectItem>
                <SelectItem value='SUPER_ADMIN'>Super Admins</SelectItem>
                <SelectItem value='MARKETER'>Marketers</SelectItem>
                <SelectItem value='ACCOUNTANT'>Accountants</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className='w-full md:w-48'>
                <SelectValue placeholder='Filter by status' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All Status</SelectItem>
                <SelectItem value='active'>Active</SelectItem>
                <SelectItem value='inactive'>Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue='overview' className='space-y-4'>
        <TabsList>
          <TabsTrigger value='overview'>Overview</TabsTrigger>
          <TabsTrigger value='users'>All Users</TabsTrigger>
          <TabsTrigger value='agents'>Agents</TabsTrigger>
          <TabsTrigger value='admins'>Admins</TabsTrigger>
        </TabsList>

        <TabsContent value='overview' className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
            <Card>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Total Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>{users.length}</div>
                <p className='text-muted-foreground text-xs'>
                  +2 from last month
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm font-medium'>
                  Active Users
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>
                  {users.filter((u) => u.isActive).length}
                </div>
                <p className='text-muted-foreground text-xs'>
                  {Math.round(
                    (users.filter((u) => u.isActive).length / users.length) *
                      100
                  )}
                  % of total
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm font-medium'>Agents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>
                  {users.filter((u) => u.role === 'AGENT').length}
                </div>
                <p className='text-muted-foreground text-xs'>Active agents</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className='pb-2'>
                <CardTitle className='text-sm font-medium'>Admins</CardTitle>
              </CardHeader>
              <CardContent>
                <div className='text-2xl font-bold'>
                  {
                    users.filter(
                      (u) => u.role === 'ADMIN' || u.role === 'SUPER_ADMIN'
                    ).length
                  }
                </div>
                <p className='text-muted-foreground text-xs'>
                  System administrators
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value='users' className='space-y-4'>
          <div className='space-y-4'>
            {filteredUsers.map((user) => (
              <Card key={user.id}>
                <CardContent className='pt-6'>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center space-x-4'>
                      <Avatar>
                        <AvatarImage src={user.profileImage} />
                        <AvatarFallback>
                          {user.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div className='space-y-1'>
                        <div className='flex items-center gap-2'>
                          <h3 className='font-medium'>{user.name}</h3>
                          <Badge className={getRoleColor(user.role)}>
                            {user.role}
                          </Badge>
                          <Badge className={getStatusColor(user.isActive)}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <div className='text-muted-foreground text-sm'>
                          <p>
                            @{user.username} • {user.email}
                          </p>
                          {user.phone && <p>{user.phone}</p>}
                        </div>
                        {user.wallet && (
                          <div className='flex items-center gap-2 text-sm'>
                            <IconWallet className='h-4 w-4' />
                            <span>
                              Balance: {user.wallet.balance.toLocaleString()}{' '}
                              {user.currency}
                            </span>
                            <Badge
                              className={getWalletStatusColor(
                                user.wallet.status
                              )}
                            >
                              {user.wallet.status}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => setSelectedUser(user)}
                      >
                        <IconEdit className='h-4 w-4' />
                      </Button>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => handleToggleUserStatus(user.id)}
                        disabled={loading}
                      >
                        {user.isActive ? (
                          <IconBan className='h-4 w-4' />
                        ) : (
                          <IconCheck className='h-4 w-4' />
                        )}
                      </Button>
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={loading}
                      >
                        <IconTrash className='h-4 w-4' />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value='agents' className='space-y-4'>
          <div className='space-y-4'>
            {filteredUsers
              .filter((user) => user.role === 'AGENT')
              .map((user) => (
                <Card key={user.id}>
                  <CardContent className='pt-6'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center space-x-4'>
                        <Avatar>
                          <AvatarImage src={user.profileImage} />
                          <AvatarFallback>
                            {user.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className='space-y-1'>
                          <div className='flex items-center gap-2'>
                            <h3 className='font-medium'>{user.name}</h3>
                            <Badge className={getStatusColor(user.isActive)}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          <div className='text-muted-foreground text-sm'>
                            <p>
                              @{user.username} • {user.email}
                            </p>
                            {user.phone && <p>{user.phone}</p>}
                          </div>
                          {user.wallet && (
                            <div className='flex items-center gap-2 text-sm'>
                              <IconWallet className='h-4 w-4' />
                              <span>
                                Balance: {user.wallet.balance.toLocaleString()}{' '}
                                {user.currency}
                              </span>
                              <Badge
                                className={getWalletStatusColor(
                                  user.wallet.status
                                )}
                              >
                                {user.wallet.status}
                              </Badge>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className='flex items-center gap-2'>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => setSelectedUser(user)}
                        >
                          <IconEdit className='h-4 w-4' />
                        </Button>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => handleToggleUserStatus(user.id)}
                          disabled={loading}
                        >
                          {user.isActive ? (
                            <IconBan className='h-4 w-4' />
                          ) : (
                            <IconCheck className='h-4 w-4' />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value='admins' className='space-y-4'>
          <div className='space-y-4'>
            {filteredUsers
              .filter(
                (user) => user.role === 'ADMIN' || user.role === 'SUPER_ADMIN'
              )
              .map((user) => (
                <Card key={user.id}>
                  <CardContent className='pt-6'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center space-x-4'>
                        <Avatar>
                          <AvatarImage src={user.profileImage} />
                          <AvatarFallback>
                            {user.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className='space-y-1'>
                          <div className='flex items-center gap-2'>
                            <h3 className='font-medium'>{user.name}</h3>
                            <Badge className={getRoleColor(user.role)}>
                              {user.role}
                            </Badge>
                            <Badge className={getStatusColor(user.isActive)}>
                              {user.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </div>
                          <div className='text-muted-foreground text-sm'>
                            <p>
                              @{user.username} • {user.email}
                            </p>
                            {user.phone && <p>{user.phone}</p>}
                          </div>
                        </div>
                      </div>
                      <div className='flex items-center gap-2'>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => setSelectedUser(user)}
                        >
                          <IconEdit className='h-4 w-4' />
                        </Button>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => handleToggleUserStatus(user.id)}
                          disabled={loading}
                        >
                          {user.isActive ? (
                            <IconBan className='h-4 w-4' />
                          ) : (
                            <IconCheck className='h-4 w-4' />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default UserManagementPage;
