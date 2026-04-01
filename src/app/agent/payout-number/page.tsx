'use client';

import { Button } from '@/components/ui/button';
import {
  getAgentDevices,
  type DeviceWithAccounts
} from '@/lib/actions/payout.actions';
import { IconLoader2, IconPlus } from '@tabler/icons-react';
import { useEffect, useMemo, useState } from 'react';
import { AddDeviceModal } from './_components/add-device-modal';
import { AddPayoutAccountModal } from './_components/add-payout-account-modal';
import { DeviceCard } from './_components/device-card';

export default function PayoutNumberPage() {
  const [devices, setDevices] = useState<DeviceWithAccounts[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDeviceOpen, setIsAddDeviceOpen] = useState(false);
  const [isAddAccountOpen, setIsAddAccountOpen] = useState(false);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const res = await getAgentDevices();
      setDevices(res.success && res.devices ? res.devices : []);
    } catch (err) {
      console.error('Error loading devices', err);
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const summary = useMemo(() => {
    const totalDevices = devices.length;
    const totalNumbers = devices.reduce(
      (sum, device) => sum + device.payoutAccounts.length,
      0
    );
    const activeNumbers = devices.reduce(
      (sum, device) =>
        sum + device.payoutAccounts.filter((acc) => acc.isActive).length,
      0
    );
    return { totalDevices, totalNumbers, activeNumbers };
  }, [devices]);

  if (loading) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-slate-50'>
        <IconLoader2 className='h-7 w-7 animate-spin text-gray-400' />
      </div>
    );
  }

  return (
    <div className='flex flex-col gap-4 bg-slate-50 pb-6'>
      <header className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h1 className='text-xl font-semibold text-slate-900 dark:text-slate-50'>
            Payout overview
          </h1>
          <p className='text-xs text-slate-500 dark:text-slate-400'>
            Review and manage your devices and payout numbers.
          </p>
        </div>
        <div className='flex gap-2'>
          <Button
            size='sm'
            variant='outline'
            onClick={() => setIsAddDeviceOpen(true)}
          >
            <IconPlus className='mr-1 h-4 w-4' />
            Add device
          </Button>
          <Button
            size='sm'
            onClick={() => setIsAddAccountOpen(true)}
            className='bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400'
          >
            <IconPlus className='mr-1 h-4 w-4' />
            Add number
          </Button>
        </div>
      </header>

      <section className='grid grid-cols-3 gap-1'>
        <SummaryCard
          label='Devices'
          value={summary.totalDevices}
          helper='Approved SMS readers'
        />
        <SummaryCard
          label='Linked numbers'
          value={summary.totalNumbers}
          helper={`${summary.activeNumbers} currently active`}
        />
        <SummaryCard
          label='Pending numbers'
          value={summary.totalNumbers - summary.activeNumbers}
          helper='Awaiting activation or approval'
        />
      </section>

      <main className='space-y-3'>
        {devices.length === 0 ? (
          <div className='rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'>
            Your payout devices will appear here once an admin approves them.
          </div>
        ) : (
          devices.map((device) => (
            <DeviceCard
              key={device.id}
              device={device}
              onRefresh={fetchDevices}
            />
          ))
        )}
      </main>

      <AddDeviceModal
        isOpen={isAddDeviceOpen}
        onOpenChange={setIsAddDeviceOpen}
        onSuccess={fetchDevices}
      />
      <AddPayoutAccountModal
        isOpen={isAddAccountOpen}
        onOpenChange={setIsAddAccountOpen}
        onSuccess={fetchDevices}
        devices={devices}
      />
    </div>
  );
}

function SummaryCard({
  label,
  value,
  helper
}: {
  label: string;
  value: number;
  helper: string;
}) {
  return (
    <div className='rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900'>
      <p className='text-xs text-slate-500 dark:text-slate-400'>{label}</p>
      <p className='mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-50'>
        {value.toLocaleString()}
      </p>
      <p className='hidden text-xs text-slate-500 sm:block dark:text-slate-400'>
        {helper}
      </p>
    </div>
  );
}
