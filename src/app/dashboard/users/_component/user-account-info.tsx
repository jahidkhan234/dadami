import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface UserAccountInfoProps {
  user: {
    id: string;
    role: string;
    isActive: boolean;
    currency?: string;
  };
}

export function UserAccountInfo({ user }: UserAccountInfoProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Information</CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label className='text-sm font-medium text-gray-500'>User ID</label>
            <p className='font-mono text-sm text-gray-900'>{user.id}</p>
          </div>
          <div>
            <label className='text-sm font-medium text-gray-500'>Role</label>
            <Badge
              className={
                user.role === 'ADMIN'
                  ? 'bg-red-100 text-red-800'
                  : user.role === 'AGENT'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-green-100 text-green-800'
              }
            >
              {user.role.toString()}
            </Badge>
          </div>
          <div>
            <label className='text-sm font-medium text-gray-500'>Status</label>
            <Badge
              className={
                user.isActive
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }
            >
              {user.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
          <div>
            <label className='text-sm font-medium text-gray-500'>
              Currency
            </label>
            <p className='text-sm text-gray-900'>
              {user.currency?.toString() || 'BDT'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
