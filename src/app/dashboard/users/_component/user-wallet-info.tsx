import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface UserWalletInfoProps {
  wallet: {
    id: string;
    status: string;
    totalDeposited?: number;
    totalWithdrawn?: number;
    currency?: string;
  };
}

export function UserWalletInfo({ wallet }: UserWalletInfoProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Wallet Information</CardTitle>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='grid grid-cols-2 gap-4'>
          <div>
            <label className='text-sm font-medium text-gray-500'>
              Wallet ID
            </label>
            <p className='font-mono text-sm text-gray-900'>{wallet.id}</p>
          </div>
          <div>
            <label className='text-sm font-medium text-gray-500'>
              Wallet Status
            </label>
            <Badge
              className={
                wallet.status === 'ACTIVE'
                  ? 'bg-green-100 text-green-800'
                  : wallet.status === 'FROZEN'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
              }
            >
              {wallet.status.toString()}
            </Badge>
          </div>
          <div>
            <label className='text-sm font-medium text-gray-500'>
              Total Deposited
            </label>
            <p className='text-sm font-semibold text-green-600'>
              {wallet.totalDeposited?.toFixed?.(2)}{' '}
              {wallet.currency?.toString()}
            </p>
          </div>
          <div>
            <label className='text-sm font-medium text-gray-500'>
              Total Withdrawn
            </label>
            <p className='text-sm font-semibold text-red-600'>
              {wallet.totalWithdrawn?.toFixed?.(2)}{' '}
              {wallet.currency?.toString()}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
