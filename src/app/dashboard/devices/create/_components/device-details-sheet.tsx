'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { formatDistanceToNow } from 'date-fns';
import {
  CalendarClock,
  Copy,
  MapPin,
  NotebookPen,
  ShieldCheck,
  Smartphone,
  User,
  Wifi
} from 'lucide-react';
import { toast } from 'sonner';
import { DeviceTableDevice } from './types';

interface DeviceDetailsSheetProps {
  device: DeviceTableDevice;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const InfoRow = ({
  label,
  value,
  helper
}: {
  label: string;
  value: React.ReactNode;
  helper?: React.ReactNode;
}) => (
  <div className='flex flex-col gap-1 rounded-md border p-3'>
    <span className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
      {label}
    </span>
    <div className='text-foreground text-sm font-semibold'>{value}</div>
    {helper && <div className='text-muted-foreground text-xs'>{helper}</div>}
  </div>
);

export function DeviceDetailsSheet({
  device,
  open,
  onOpenChange
}: DeviceDetailsSheetProps) {
  const lastSeen = device.lastSeen ? new Date(device.lastSeen) : null;
  const activationExpiry = device.activationKeyExpiresAt
    ? new Date(device.activationKeyExpiresAt)
    : null;

  const copyToClipboard = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied to clipboard`);
    } catch {
      toast.error('Unable to copy to clipboard');
    }
  };

  const activeAccounts = device.payoutAccounts.filter((acc) => acc.isActive);
  const verifiedAccounts = device.payoutAccounts.filter(
    (acc) => acc.isVerified
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side='right'
        className='flex h-full w-full flex-col gap-0 p-0 sm:max-w-xl'
      >
        <SheetHeader className='border-b px-6 pt-6 pb-4'>
          <SheetTitle className='flex flex-col gap-1 text-left'>
            <span className='text-base font-semibold'>{device.name}</span>
            <span className='text-muted-foreground text-sm font-normal'>
              {device.email}
            </span>
          </SheetTitle>
          <SheetDescription className='text-left'>
            Detailed information about this reader device
          </SheetDescription>
          <div className='mt-4 flex flex-wrap gap-2'>
            <Badge variant={device.isActive ? 'default' : 'outline'}>
              {device.isActive ? 'Active' : 'Inactive'}
            </Badge>
            <Badge variant={device.isOnline ? 'default' : 'secondary'}>
              <Wifi className='mr-1 h-3 w-3' />
              {device.isOnline ? 'Online' : 'Offline'}
            </Badge>
            {device.activationKey && (
              <Badge variant='outline' className='font-mono text-xs'>
                Activation key ready
              </Badge>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className='h-[calc(100vh-180px)] flex-1'>
          <div className='space-y-6 px-6 py-4'>
            <section className='space-y-3'>
              <div className='flex items-center gap-2'>
                <Smartphone className='text-muted-foreground h-4 w-4' />
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Device overview
                </h3>
              </div>
              <div className='grid gap-3 sm:grid-cols-2'>
                <InfoRow
                  label='Email'
                  value={
                    <div className='flex items-center justify-between gap-2'>
                      <span>{device.email}</span>
                      <Button
                        variant='ghost'
                        size='icon'
                        className='h-7 w-7'
                        onClick={() => copyToClipboard(device.email, 'Email')}
                      >
                        <Copy className='h-3 w-3' />
                      </Button>
                    </div>
                  }
                />
                <InfoRow
                  label='Agent'
                  value={
                    device.agent?.user ? (
                      <div className='flex flex-col items-end'>
                        <span>{device.agent.user.name ?? 'Unnamed agent'}</span>
                        <span className='text-muted-foreground text-xs'>
                          @{device.agent.user.username}
                        </span>
                      </div>
                    ) : (
                      <span className='text-muted-foreground'>Unassigned</span>
                    )
                  }
                  helper={
                    device.agent?.user?.email ? (
                      <span className='flex items-center justify-end gap-1'>
                        <User className='h-3 w-3' />
                        {device.agent.user.email}
                      </span>
                    ) : undefined
                  }
                />
                {device.deviceName && (
                  <InfoRow label='Device name' value={device.deviceName} />
                )}
                {device.deviceModel && (
                  <InfoRow label='Model' value={device.deviceModel} />
                )}
                {device.deviceLocation && (
                  <InfoRow
                    label='Location'
                    value={
                      <span className='flex items-center gap-1'>
                        <MapPin className='h-3 w-3' />
                        {device.deviceLocation}
                      </span>
                    }
                  />
                )}
                {device.deviceIp && (
                  <InfoRow
                    label='IP address'
                    value={
                      <span className='font-mono text-sm'>
                        {device.deviceIp}
                      </span>
                    }
                  />
                )}
                {device.imei && <InfoRow label='IMEI' value={device.imei} />}
                {device.macAddress && (
                  <InfoRow label='MAC address' value={device.macAddress} />
                )}
              </div>
            </section>

            <Separator />

            <section className='space-y-3'>
              <div className='flex items-center gap-2'>
                <ShieldCheck className='text-muted-foreground h-4 w-4' />
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Status & activation
                </h3>
              </div>
              <div className='grid gap-3 sm:grid-cols-2'>
                <InfoRow
                  label='Activation key'
                  value={
                    device.activationKey ? (
                      <div className='flex items-center justify-between gap-2'>
                        <span className='font-mono text-sm'>
                          {device.activationKey}
                        </span>
                        <Button
                          variant='ghost'
                          size='icon'
                          className='h-7 w-7'
                          onClick={() =>
                            copyToClipboard(
                              device.activationKey || '',
                              'Activation key'
                            )
                          }
                        >
                          <Copy className='h-3 w-3' />
                        </Button>
                      </div>
                    ) : (
                      <span className='text-muted-foreground'>
                        Not generated
                      </span>
                    )
                  }
                  helper={
                    activationExpiry
                      ? `Expires ${activationExpiry.toLocaleString()}`
                      : undefined
                  }
                />
                <InfoRow
                  label='Token hash'
                  value={
                    device.tokenHash ? (
                      <span className='font-mono text-xs'>
                        {device.tokenHash.slice(0, 10)}•••
                      </span>
                    ) : (
                      <span className='text-muted-foreground'>
                        Pending activation
                      </span>
                    )
                  }
                />
                <InfoRow
                  label='Registered'
                  value={new Date(device.registeredAt).toLocaleString()}
                  helper={formatDistanceToNow(new Date(device.registeredAt), {
                    addSuffix: true
                  })}
                />
                <InfoRow
                  label='Last seen'
                  value={
                    lastSeen ? (
                      lastSeen.toLocaleString()
                    ) : (
                      <span className='text-muted-foreground'>Never</span>
                    )
                  }
                  helper={
                    lastSeen
                      ? formatDistanceToNow(lastSeen, { addSuffix: true })
                      : undefined
                  }
                />
              </div>
            </section>

            <Separator />

            <section className='space-y-3'>
              <div className='flex items-center gap-2'>
                <NotebookPen className='text-muted-foreground h-4 w-4' />
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Linked payout accounts ({device.payoutAccounts.length})
                </h3>
              </div>

              <div className='grid gap-3 sm:grid-cols-2'>
                <InfoRow
                  label='Active accounts'
                  value={activeAccounts.length}
                />
                <InfoRow
                  label='Verified accounts'
                  value={verifiedAccounts.length}
                />
              </div>

              {device.payoutAccounts.length > 0 ? (
                <div className='space-y-3'>
                  {device.payoutAccounts.map((account) => (
                    <div
                      key={account.id}
                      className='bg-muted/20 rounded-lg border p-3 text-sm'
                    >
                      <p className='text-foreground font-semibold'>
                        {account.accountName}{' '}
                        <span className='text-muted-foreground font-mono text-xs'>
                          ({account.accountNumber})
                        </span>
                      </p>
                      <p className='text-muted-foreground text-xs'>
                        {account.provider} • {account.mobileBankingType} •{' '}
                        {account.approvalStatus}
                      </p>
                      <p className='text-muted-foreground text-xs'>
                        Total payouts: {account.totalPayouts} • ৳
                        {account.totalAmountPaid.toLocaleString(undefined, {
                          maximumFractionDigits: 0
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className='text-muted-foreground text-sm'>
                  No payout accounts linked to this device.
                </p>
              )}
            </section>

            <Separator />

            <section className='space-y-3'>
              <div className='flex items-center gap-2'>
                <CalendarClock className='text-muted-foreground h-4 w-4' />
                <h3 className='text-muted-foreground text-sm font-semibold tracking-wide uppercase'>
                  Metadata
                </h3>
              </div>
              <div className='grid gap-3 sm:grid-cols-2'>
                <InfoRow
                  label='Created at'
                  value={new Date(device.createdAt).toLocaleString()}
                />
                <InfoRow
                  label='Updated at'
                  value={new Date(device.updatedAt).toLocaleString()}
                />
                <InfoRow
                  label='Total SMS processed'
                  value={device.totalSmsProcessed}
                />
                <InfoRow
                  label='Notes'
                  value={
                    device.notes ? (
                      <span className='line-clamp-2'>{device.notes}</span>
                    ) : (
                      <span className='text-muted-foreground'>No notes</span>
                    )
                  }
                />
              </div>
            </section>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
