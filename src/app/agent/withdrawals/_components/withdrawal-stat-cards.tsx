import { CheckCircledIcon, ClockIcon } from '@radix-ui/react-icons';
import { IoTrendingUp } from 'react-icons/io5';

interface WithdrawalStatCardsProps {
  todayAssigned: number;
  todayAssignedAmount: number;
  todayCompleted: number;
  todayCompletedAmount: number;
  pendingCount: number;
  pendingAmount: number;
  currency: string;
}

export function WithdrawalStatCards({
  todayAssigned,
  todayAssignedAmount,
  todayCompleted,
  todayCompletedAmount,
  pendingCount,
  pendingAmount,
  currency
}: WithdrawalStatCardsProps) {
  return (
    <div className='my-2 grid grid-cols-3 gap-1'>
      {/* Today Assigned Card */}
      <div className='rounded-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100/50 p-2'>
        <div className='flex items-start justify-between'>
          <div className='flex-1'>
            <p className='text-xs font-medium tracking-wide text-blue-600 uppercase'>
              Today Assigned
            </p>
            <div className='mt-1.5 flex items-baseline gap-1'>
              <span className='text-lg font-bold text-blue-900'>
                {todayAssigned}
              </span>
              <span className='text-xs text-blue-700'>request</span>
            </div>
            <p className='mt-1 flex items-end gap-0.5 text-sm font-semibold text-blue-900'>
              {todayAssignedAmount.toLocaleString()}
              <span className='text-xs text-blue-700'> {currency}</span>
            </p>
          </div>
          <div className='flex size-6 items-center justify-center rounded-lg bg-blue-200'>
            <IoTrendingUp className='size-4 text-blue-600' />
          </div>
        </div>
      </div>

      {/* Today Completed Card */}
      <div className='rounded-lg border border-green-200 bg-gradient-to-br from-green-50 to-green-100/50 p-2'>
        <div className='flex items-start justify-between'>
          <div className='flex-1'>
            <p className='text-xs font-medium tracking-wide text-green-600 uppercase'>
              Today Done
            </p>
            <div className='mt-1.5 flex items-baseline gap-1'>
              <span className='text-lg font-bold text-green-900'>
                {todayCompleted}
              </span>
              <span className='text-xs text-green-700'>request</span>
            </div>
            <p className='mt-1 flex items-end gap-0.5 text-sm font-semibold text-green-900'>
              {todayCompletedAmount.toLocaleString()}{' '}
              <span className='text-xs text-green-700'>{currency}</span>
            </p>
          </div>
          <div className='flex size-6 items-center justify-center rounded-lg bg-green-200'>
            <CheckCircledIcon className='size-4 text-green-600' />
          </div>
        </div>
      </div>

      {/* Pending Card */}
      <div className='rounded-lg border border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100/50 p-2'>
        <div className='flex items-start justify-between'>
          <div className='flex-1'>
            <p className='text-xs font-medium tracking-wide text-amber-600 uppercase'>
              Pending Request
            </p>
            <div className='mt-1.5 flex items-baseline gap-1'>
              <span className='text-lg font-bold text-amber-900'>
                {pendingCount}
              </span>
              <span className='text-xs text-amber-700'>request</span>
            </div>
            <p className='mt-1 flex items-end gap-0.5 text-sm font-semibold text-amber-900'>
              {pendingAmount.toLocaleString()}{' '}
              <span className='text-xs text-amber-700'>{currency}</span>
            </p>
          </div>
          <div className='flex size-6 items-center justify-center rounded-lg bg-amber-200'>
            <ClockIcon className='size-4 text-amber-600' />
          </div>
        </div>
      </div>
    </div>
  );
}
