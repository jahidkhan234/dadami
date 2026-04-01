'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  adminCreateAffiliateManager,
  adminReconcileAffiliateWeekAll,
  adminRunAffiliateDailySettlement
} from '@/lib/actions/affiliate-admin.actions';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

export function AffiliateAdminTools() {
  const [isPending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState<null | {
    mode: 'daily' | 'weeklyAll';
  }>(null);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [commission, setCommission] = useState('25');

  const runDaily = () => {
    startTransition(async () => {
      try {
        await adminRunAffiliateDailySettlement({ mode: 'yesterday' });
        toast.success('Daily calculation done (yesterday)');
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      }
    });
  };

  const runWeeklyAll = () => {
    startTransition(async () => {
      try {
        const res = await adminReconcileAffiliateWeekAll();
        toast.success(`Weekly calculation done (ok ${res.ok}/${res.total})`);
      } catch (e: any) {
        toast.error(e?.message || 'Failed');
      }
    });
  };

  const createAffiliate = () => {
    startTransition(async () => {
      const pct = Number(commission);
      const res = await adminCreateAffiliateManager({
        name,
        username,
        email,
        phone,
        password,
        commissionPercentage: pct
      });
      if (!res.success) {
        toast.error(res.error || 'Failed');
        return;
      }
      toast.success('Affiliate manager created');
      setOpen(false);
      setName('');
      setUsername('');
      setEmail('');
      setPhone('');
      setPassword('');
      setCommission('25');
    });
  };

  return (
    <div className='flex flex-col gap-3 rounded-md border p-3 md:flex-row md:items-center md:justify-between'>
      <div className='flex flex-col gap-2 md:flex-row md:items-center'>
        <AlertDialog
          open={confirmOpen?.mode === 'daily'}
          onOpenChange={(o) => !o && setConfirmOpen(null)}
        >
          <AlertDialogTrigger asChild>
            <Button
              onClick={() => setConfirmOpen({ mode: 'daily' })}
              disabled={isPending}
            >
              Daily calculation (no date)
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm daily calculation</AlertDialogTitle>
              <AlertDialogDescription>
                This will calculate affiliate daily delta for yesterday and
                update balances. Continue?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setConfirmOpen(null);
                  runDaily();
                }}
              >
                Run
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <AlertDialog
          open={confirmOpen?.mode === 'weeklyAll'}
          onOpenChange={(o) => !o && setConfirmOpen(null)}
        >
          <AlertDialogTrigger asChild>
            <Button
              variant='outline'
              onClick={() => setConfirmOpen({ mode: 'weeklyAll' })}
              disabled={isPending}
            >
              Weekly total calculation (+/-)
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm weekly calculation</AlertDialogTitle>
              <AlertDialogDescription>
                This will reconcile the current week for all affiliates and
                adjust balances if needed. Continue?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setConfirmOpen(null);
                  runWeeklyAll();
                }}
              >
                Run
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant='outline'>Create affiliate manager</Button>
        </DialogTrigger>
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle>Create affiliate manager</DialogTitle>
          </DialogHeader>
          <div className='grid gap-3'>
            <div className='grid gap-1'>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className='grid gap-1'>
              <Label>Username</Label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className='grid gap-1'>
              <Label>Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className='grid gap-1'>
              <Label>Phone</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div className='grid gap-1'>
              <Label>Password</Label>
              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className='grid gap-1'>
              <Label>Commission %</Label>
              <Input
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
              />
            </div>
            <Button onClick={createAffiliate} disabled={isPending}>
              Create
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
