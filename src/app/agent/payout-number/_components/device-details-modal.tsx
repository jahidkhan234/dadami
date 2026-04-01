'use client';

import { Button } from '@/components/ui/button';
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalDescription,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalTitle
} from '@/components/ui/responsive-modal';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DeviceWithAccounts } from '@/lib/actions/payout.actions';
import { formatTimeAgo } from '@/lib/format';
import {
  IconBolt,
  IconCalendar,
  IconCheck,
  IconClock,
  IconDeviceMobile,
  IconGlobe,
  IconMail,
  IconMapPin,
  IconNote,
  IconWallet
} from '@tabler/icons-react';
import { format } from 'date-fns';
import { PayoutAccountCard } from './payout-account-card';

interface DeviceDetailsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  device: DeviceWithAccounts;
}

export function DeviceDetailsModal({
  isOpen,
  onOpenChange,
  device
}: DeviceDetailsModalProps) {
  const verifiedAccounts = device.payoutAccounts.filter(
    (acc) => acc.isVerified
  );
  const activeAccounts = device.payoutAccounts.filter((acc) => acc.isActive);
  const totalPayouts = device.payoutAccounts.reduce(
    (sum, acc) => sum + acc.totalPayouts,
    0
  );
  const totalAmount = device.payoutAccounts.reduce(
    (sum, acc) => sum + acc.totalAmountPaid,
    0
  );

  return (
    <ResponsiveModal open={isOpen} onOpenChange={onOpenChange}>
      <ResponsiveModalContent
        side='bottom'
        className='max-h-[90vh] border-white/10 bg-transparent backdrop-blur-xl'
      >
        <ResponsiveModalHeader className='border-b border-white/10 pb-2'>
          <div className='flex items-center gap-3'>
            <div
              className={`flex size-8 items-center justify-center rounded-xl shadow-lg ${
                device.isActive
                  ? 'bg-gradient-to-br from-green-400 to-emerald-500'
                  : 'bg-gradient-to-br from-gray-400 to-gray-500'
              }`}
            >
              <IconDeviceMobile className='size-6 text-white' />
            </div>
            <div className='flex-1'>
              <ResponsiveModalTitle className='text-sm font-semibold text-white'>
                {device.deviceName || 'Unnamed Device'}
              </ResponsiveModalTitle>
              <ResponsiveModalDescription className='text-xs text-white/70'>
                Device Details & Information
              </ResponsiveModalDescription>
            </div>
            <div className='flex gap-2'>
              {device.isActive ? (
                <span className='rounded-full bg-gradient-to-r from-green-400 to-emerald-500 px-3 py-1 text-xs font-semibold text-white shadow-sm'>
                  Active
                </span>
              ) : (
                <span className='rounded-full bg-gradient-to-r from-gray-400 to-gray-500 px-3 py-1 text-xs font-semibold text-white shadow-sm'>
                  Pending Approval
                </span>
              )}
              {device.isOnline && (
                <span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200'>
                  <IconBolt className='h-3 w-3' />
                  Online
                </span>
              )}
            </div>
          </div>
        </ResponsiveModalHeader>

        <ScrollArea className='relative h-[calc(90vh-200px)]'>
          <div className='space-y-1 px-6 py-2'>
            {/* Glass Gradient Background */}
            <div className='absolute inset-0 -z-10 size-72 bg-gradient-to-b from-indigo-600 via-yellow-700 to-sky-500 blur-3xl' />

            {/* Device Information */}
            <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
              <h3 className='mb-4 flex items-center gap-2 text-sm font-semibold text-white'>
                <IconDeviceMobile className='h-4 w-4' />
                Device Information
              </h3>
              <div className='space-y-3'>
                <div className='flex items-start justify-between gap-4'>
                  <div className='flex items-center gap-2 text-xs text-white/60'>
                    <IconMail className='h-4 w-4' />
                    <span>Email</span>
                  </div>
                  <div className='text-right text-xs font-medium text-white'>
                    {device.email}
                  </div>
                </div>

                {/* Device Nickname */}
                <div className='flex items-start justify-between gap-4'>
                  <div className='flex items-center gap-2 text-xs text-white/60'>
                    <IconDeviceMobile className='h-4 w-4' />
                    <span>Nickname</span>
                  </div>
                  <div className='text-right text-xs font-medium text-white'>
                    {device.name}
                  </div>
                </div>

                {/* Device Name */}
                {device.deviceName && (
                  <div className='flex items-start justify-between gap-4'>
                    <div className='flex items-center gap-2 text-xs text-white/60'>
                      <IconDeviceMobile className='h-4 w-4' />
                      <span>Device Name</span>
                    </div>
                    <div className='text-right text-xs font-medium text-white'>
                      {device.deviceName}
                    </div>
                  </div>
                )}

                {/* Device Model */}
                {device.deviceModel && (
                  <div className='flex items-start justify-between gap-4'>
                    <div className='flex items-center gap-2 text-xs text-white/60'>
                      <IconDeviceMobile className='h-4 w-4' />
                      <span>Model</span>
                    </div>
                    <div className='text-right text-xs font-medium text-white'>
                      {device.deviceModel}
                    </div>
                  </div>
                )}

                {/* IP Address */}
                {device.deviceIp && (
                  <div className='flex items-start justify-between gap-4'>
                    <div className='flex items-center gap-2 text-xs text-white/60'>
                      <IconGlobe className='h-4 w-4' />
                      <span>IP Address</span>
                    </div>
                    <div className='text-right font-mono text-xs font-medium text-white'>
                      {device.deviceIp}
                    </div>
                  </div>
                )}

                {/* Location */}
                {device.deviceLocation && (
                  <div className='flex items-start justify-between gap-4'>
                    <div className='flex items-center gap-2 text-xs text-white/60'>
                      <IconMapPin className='h-4 w-4' />
                      <span>Location</span>
                    </div>
                    <div className='text-right text-xs font-medium text-white'>
                      {device.deviceLocation}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Status & Dates */}
            <div className='grid grid-cols-2 gap-2'>
              {/* Registration Date */}
              <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
                <div className='mb-2 flex items-center gap-2 text-xs text-white/60'>
                  <IconCalendar className='h-4 w-4' />
                  <span>Registered</span>
                </div>
                <div className='text-sm font-semibold text-white'>
                  {format(new Date(device.registeredAt), 'MMM dd, yyyy')}
                </div>
                <div className='mt-1 text-xs text-white/60'>
                  {formatTimeAgo(device.registeredAt, { addSuffix: true })}
                </div>
              </div>

              {/* Last Active */}
              <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
                <div className='mb-2 flex items-center gap-2 text-xs text-white/60'>
                  <IconClock className='h-4 w-4' />
                  <span>Last Active</span>
                </div>
                {device.lastSeen ? (
                  <>
                    <div className='text-sm font-semibold text-white'>
                      {format(new Date(device.lastSeen), 'MMM dd, yyyy')}
                    </div>
                    <div className='mt-1 text-xs text-white/60'>
                      {formatTimeAgo(device.lastSeen, { addSuffix: true })}
                    </div>
                  </>
                ) : (
                  <div className='text-sm font-medium text-white/50'>Never</div>
                )}
              </div>
            </div>

            {/* Notes */}
            {device.notes && (
              <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
                <div className='mb-2 flex items-center gap-2 text-xs text-white/60'>
                  <IconNote className='h-4 w-4' />
                  <span>Notes</span>
                </div>
                <p className='text-sm text-white/80'>{device.notes}</p>
              </div>
            )}

            {/* Statistics */}
            <div className='rounded-xl border border-white/10 bg-gradient-to-br from-purple-400 via-indigo-500 to-blue-700 p-4'>
              <h3 className='mb-4 flex items-center gap-2 text-sm font-semibold text-white'>
                <IconWallet className='h-4 w-4' />
                Statistics
              </h3>
              <div className='grid grid-cols-2 gap-4'>
                {/* Total Accounts */}
                <div>
                  <div className='text-xs text-white/60'>Total Accounts</div>
                  <div className='mt-1 text-2xl font-bold text-white'>
                    {device.payoutAccounts.length}
                  </div>
                </div>

                {/* Verified Accounts */}
                <div>
                  <div className='text-xs text-white/60'>Verified</div>
                  <div className='mt-1 flex items-center gap-1 text-2xl font-bold text-white'>
                    <IconCheck className='h-5 w-5 text-green-400' />
                    {verifiedAccounts.length}
                  </div>
                </div>

                {/* Active Accounts */}
                <div>
                  <div className='text-xs text-white/60'>Active</div>
                  <div className='mt-1 text-2xl font-bold text-white'>
                    {activeAccounts.length}
                  </div>
                </div>

                {/* Total Payouts */}
                <div>
                  <div className='text-xs text-white/60'>Total Payouts</div>
                  <div className='mt-1 text-2xl font-bold text-white'>
                    {totalPayouts}
                  </div>
                </div>
              </div>

              {/* Total Amount */}
              <div className='mt-4 rounded-lg border border-white/10 bg-white/10 p-3'>
                <div className='text-xs text-white/60'>Total Amount Paid</div>
                <div className='mt-1 text-xl font-bold text-white'>
                  ৳
                  {totalAmount.toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                  })}
                </div>
                <div className='mt-2 text-sm text-white/80'>
                  {device.totalSmsProcessed} SMS processed
                </div>
              </div>
            </div>

            {/* Payout Accounts */}
            {device.payoutAccounts.length > 0 ? (
              <div className='rounded-xl border border-white/10 bg-white/5 p-4'>
                <h3 className='mb-4 flex items-center gap-2 text-sm font-semibold text-white'>
                  <IconWallet className='h-4 w-4' />
                  Payout Accounts ({device.payoutAccounts.length})
                </h3>
                <div className='space-y-3'>
                  {device.payoutAccounts.map((account) => (
                    <div
                      key={account.id}
                      className='rounded-lg border border-white/10 bg-white/5 p-3'
                    >
                      <PayoutAccountCard account={account} />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className='rounded-xl border-2 border-dashed border-white/20 bg-white/5 p-6 text-center'>
                <div className='mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/10'>
                  <IconWallet className='h-7 w-7 text-white/40' />
                </div>
                <p className='text-sm font-medium text-white/60'>
                  No payout accounts added yet
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
        <ResponsiveModalFooter className='flex w-full flex-col items-center gap-2'>
          <Button
            onClick={() => onOpenChange(false)}
            className='w-full'
            variant='destructive'
          >
            Close
          </Button>
        </ResponsiveModalFooter>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
