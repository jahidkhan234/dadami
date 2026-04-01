'use client';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { BonusConfig } from '@prisma/client';

interface BonusConfigDetailsModalProps {
  config: BonusConfig;
  isOpen: boolean;
  onClose: () => void;
}

export const BonusConfigDetailsModal: React.FC<
  BonusConfigDetailsModalProps
> = ({ config, isOpen, onClose }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-h-[90vh] max-w-2xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Bonus Config Details</DialogTitle>
          <DialogDescription>
            View complete information about this bonus configuration
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          {/* Basic Information */}
          <div className='space-y-3'>
            <h3 className='text-lg font-semibold'>Basic Information</h3>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Config ID
                </label>
                <p className='font-mono text-sm'>{config.id}</p>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Title
                </label>
                <p className='font-medium'>{config.title}</p>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  System Type
                </label>
                <Badge variant='outline' className='mt-1'>
                  {config.systemType.replace(/_/g, ' ').toLowerCase()}
                </Badge>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Status
                </label>
                <Badge
                  variant='outline'
                  className={`mt-1 ${
                    config.isActive
                      ? 'border-green-200 bg-green-50 text-green-700'
                      : 'border-gray-200 bg-gray-50 text-gray-700'
                  }`}
                >
                  {config.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Target Wallet
                </label>
                <Badge variant='outline' className='mt-1'>
                  {config.targetWallet === 'MAIN'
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
                  {Number(config.amount).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}{' '}
                  BDT
                </p>
              </div>
              {config.percentage && (
                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Percentage
                  </label>
                  <p className='text-lg font-semibold'>
                    {config.percentage.toFixed(2)}%
                  </p>
                </div>
              )}
            </div>
            <div className='bg-muted mt-2 rounded-md p-3'>
              <p className='text-sm'>
                {config.percentage
                  ? `Users will receive ${config.percentage}% of their deposit amount, up to a maximum of ${config.amount.toLocaleString()} BDT`
                  : `Users will receive a fixed amount of ${config.amount.toLocaleString()} BDT`}
              </p>
            </div>
          </div>

          <Separator />

          {/* Dates */}
          <div className='space-y-3'>
            <h3 className='text-lg font-semibold'>Timeline</h3>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Created At
                </label>
                <p className='text-sm'>
                  {new Date(config.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <label className='text-muted-foreground text-sm font-medium'>
                  Updated At
                </label>
                <p className='text-sm'>
                  {new Date(config.updatedAt).toLocaleString()}
                </p>
              </div>
              {config.expiresAt && (
                <div>
                  <label className='text-muted-foreground text-sm font-medium'>
                    Expires At
                  </label>
                  <p className='text-sm'>
                    {new Date(config.expiresAt).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
