import { CheckCircledIcon, ClockIcon } from '@radix-ui/react-icons';
import { XCircleIcon } from 'lucide-react';
import { IoTrendingUp } from 'react-icons/io5';

interface TopUpStatCardsProps {
  totalRequests: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  totalAmount: number;
  currency: string;
}

export function TopUpStatCards({
  totalRequests,
  pendingCount,
  approvedCount,
  rejectedCount,
  totalAmount,
  currency
}: TopUpStatCardsProps) {
  return (
    <div className='my-2 grid grid-cols-2 gap-1'>
      {/* Total Requests Card */}
      <div className='rounded-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100/50 p-2'>
        <div className='flex items-start justify-between'>
          <div className='flex-1'>
            <p className='text-xs font-medium tracking-wide text-blue-600 uppercase'>
              Total Requests
            </p>
            <div className='mt-1.5 flex items-baseline gap-1'>
              <span className='text-lg font-bold text-blue-900'>
                {totalRequests}
              </span>
              <span className='text-xs text-blue-700'>requests</span>
            </div>
            <p className='mt-1 flex items-end gap-0.5 text-sm font-semibold text-blue-900'>
              {totalAmount.toLocaleString()}
              <span className='text-xs text-blue-700'> {currency}</span>
            </p>
          </div>
          <div className='flex size-6 items-center justify-center rounded-lg bg-blue-200'>
            <IoTrendingUp className='size-4 text-blue-600' />
          </div>
        </div>
      </div>

      {/* Pending Card */}
      <div className='rounded-lg border border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100/50 p-2'>
        <div className='flex items-start justify-between'>
          <div className='flex-1'>
            <p className='text-xs font-medium tracking-wide text-amber-600 uppercase'>
              Pending
            </p>
            <div className='mt-1.5 flex items-baseline gap-1'>
              <span className='text-lg font-bold text-amber-900'>
                {pendingCount}
              </span>
              <span className='text-xs text-amber-700'>requests</span>
            </div>
            <p className='mt-1 text-xs text-amber-700'>Awaiting approval</p>
          </div>
          <div className='flex size-6 items-center justify-center rounded-lg bg-amber-200'>
            <ClockIcon className='size-4 text-amber-600' />
          </div>
        </div>
      </div>

      {/* Approved Card */}
      <div className='rounded-lg border border-green-200 bg-gradient-to-br from-green-50 to-green-100/50 p-2'>
        <div className='flex items-start justify-between'>
          <div className='flex-1'>
            <p className='text-xs font-medium tracking-wide text-green-600 uppercase'>
              Approved
            </p>
            <div className='mt-1.5 flex items-baseline gap-1'>
              <span className='text-lg font-bold text-green-900'>
                {approvedCount}
              </span>
              <span className='text-xs text-green-700'>requests</span>
            </div>
            <p className='mt-1 text-xs text-green-700'>
              Successfully processed
            </p>
          </div>
          <div className='flex size-6 items-center justify-center rounded-lg bg-green-200'>
            <CheckCircledIcon className='size-4 text-green-600' />
          </div>
        </div>
      </div>

      {/* Rejected Card */}
      <div className='rounded-lg border border-red-200 bg-gradient-to-br from-red-50 to-red-100/50 p-2'>
        <div className='flex items-start justify-between'>
          <div className='flex-1'>
            <p className='text-xs font-medium tracking-wide text-red-600 uppercase'>
              Rejected
            </p>
            <div className='mt-1.5 flex items-baseline gap-1'>
              <span className='text-lg font-bold text-red-900'>
                {rejectedCount}
              </span>
              <span className='text-xs text-red-700'>requests</span>
            </div>
            <p className='mt-1 text-xs text-red-700'>Not approved</p>
          </div>
          <div className='flex size-6 items-center justify-center rounded-lg bg-red-200'>
            <XCircleIcon className='size-4 text-red-600' />
          </div>
        </div>
      </div>
    </div>
  );
}
