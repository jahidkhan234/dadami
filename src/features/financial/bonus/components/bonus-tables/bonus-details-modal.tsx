'use client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import {
  Bonus,
  BonusStatus,
  BonusSystemType,
  BonusTargetWallet,
  BonusType
} from '@prisma/client';
import { Separator } from '@/components/ui/separator';

interface BonusDetailsModalProps {
  bonus: Bonus & {
    user?: {
      id: string;
      name: string | null;
      username: string | null;
      email: string | null;
    };
    transaction?: {
      id: string;
      trxId: string | null;
      amount: number;
    };
  };
  isOpen: boolean;
  onClose: () => void;
}

export const BonusDetailsModal: React.FC<BonusDetailsModalProps> = ({
  bonus,
  isOpen,
  onClose
}) => {
  const getStatusColor = (status: BonusStatus) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'PENDING':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'CLAIMED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'REJECTED':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-h-[90vh] max-w-2xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Bonus Details</DialogTitle>
          <DialogDescription>
            View complete information about this bonus
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          {/* Basic Information */}
          <div className='space-y-3'>
            <h3 className='text-lg font-semibold'>Basic Information</h3>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Bonus ID
                </label>
                <p className='font-mono text-sm'>{bonus.id}</p>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Title
                </label>
                <p className='font-medium'>{bonus.title || 'Bonus'}</p>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Type
                </label>
                <Badge variant='outline' className='mt-1'>
                  {bonus.type.replace(/_/g, ' ').toLowerCase()}
                </Badge>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  System Type
                </label>
                <Badge variant='outline' className='mt-1'>
                  {bonus.systemType.replace(/_/g, ' ').toLowerCase()}
                </Badge>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Status
                </label>
                <Badge
                  variant='outline'
                  className={`mt-1 ${getStatusColor(bonus.status)}`}
                >
                  {bonus.status.toLowerCase()}
                </Badge>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Target Wallet
                </label>
                <Badge variant='outline' className='mt-1'>
                  {bonus.targetWallet === 'MAIN'
                    ? 'Main Wallet'
                    : 'Bonus Wallet'}
                </Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Amount Information */}
          <div className='space-y-3'>
            <h3 className='text-lg font-semibold'>Amount Information</h3>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Amount
                </label>
                <p className='text-lg font-semibold text-green-600'>
                  {Number(bonus.amount).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}{' '}
                  {bonus.currency}
                </p>
              </div>
              {bonus.percentage && (
                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Percentage
                  </label>
                  <p className='text-lg font-semibold'>
                    {bonus.percentage.toFixed(2)}%
                  </p>
                </div>
              )}
              {bonus.turnoverMultiplier && (
                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Turnover Multiplier
                  </label>
                  <p className='text-lg font-semibold'>
                    {bonus.turnoverMultiplier.toFixed(2)}x
                  </p>
                </div>
              )}
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Requires Turnover
                </label>
                <Badge variant='outline' className='mt-1'>
                  {bonus.requiresTurnover ? 'Yes' : 'No'}
                </Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* User Information */}
          {bonus.user && (
            <>
              <div className='space-y-3'>
                <h3 className='text-lg font-semibold'>User Information</h3>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Name
                    </label>
                    <p className='font-medium'>{bonus.user.name || '-'}</p>
                  </div>
                  <div>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Username
                    </label>
                    <p className='font-medium'>{bonus.user.username || '-'}</p>
                  </div>
                  <div className='col-span-2'>
                    <label className='text-muted-foreground text-sm font-medium'>
                      Email
                    </label>
                    <p className='font-medium'>{bonus.user.email || '-'}</p>
                  </div>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Dates */}
          <div className='space-y-3'>
            <h3 className='text-lg font-semibold'>Timeline</h3>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Created At
                </label>
                <p className='text-sm'>
                  {new Date(bonus.createdAt).toLocaleString()}
                </p>
              </div>
              {bonus.expiresAt && (
                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Expires At
                  </label>
                  <p className='text-sm'>
                    {new Date(bonus.expiresAt).toLocaleString()}
                  </p>
                </div>
              )}
              {bonus.claimedAt && (
                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Claimed At
                  </label>
                  <p className='text-sm'>
                    {new Date(bonus.claimedAt).toLocaleString()}
                  </p>
                </div>
              )}
              {bonus.approvedAt && (
                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Approved At
                  </label>
                  <p className='text-sm'>
                    {new Date(bonus.approvedAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          {bonus.notes && (
            <>
              <Separator />
              <div className='space-y-3'>
                <h3 className='text-lg font-semibold'>Notes</h3>
                <p className='text-muted-foreground text-sm'>{bonus.notes}</p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
