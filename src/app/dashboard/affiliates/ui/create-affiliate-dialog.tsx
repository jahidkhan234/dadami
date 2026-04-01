'use client';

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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  adminCreateAffiliateManager,
  getAllTLs,
  getAllManagers
} from '@/lib/actions/affiliate-admin.actions';
import { useEffect, useState, useTransition } from 'react';
import { toast } from 'sonner';

type TLOption = {
  id: string;
  name: string;
  email: string;
  tlCode: string | null;
};

type ManagerOption = {
  id: string;
  name: string;
  email: string;
  promoCode: string;
};

export function CreateAffiliateDialog() {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [commission, setCommission] = useState('25');
  const [affiliateType, setAffiliateType] = useState<
    'TL' | 'MANAGER' | 'AFFILIATE'
  >('AFFILIATE');
  const [selectedTlId, setSelectedTlId] = useState<string>('');
  const [selectedManagerId, setSelectedManagerId] = useState<string>('');
  const [tls, setTls] = useState<TLOption[]>([]);
  const [managers, setManagers] = useState<ManagerOption[]>([]);
  const [loadingTls, setLoadingTls] = useState(false);
  const [loadingManagers, setLoadingManagers] = useState(false);

  // Load TLs when dialog opens and type is MANAGER
  useEffect(() => {
    if (open && affiliateType === 'MANAGER') {
      setLoadingTls(true);
      getAllTLs()
        .then((data) => {
          setTls(data);
          setLoadingTls(false);
        })
        .catch(() => setLoadingTls(false));
    }
  }, [open, affiliateType]);

  // Load Managers when dialog opens and type is AFFILIATE
  useEffect(() => {
    if (open && affiliateType === 'AFFILIATE') {
      setLoadingManagers(true);
      getAllManagers()
        .then((data) => {
          setManagers(data);
          setLoadingManagers(false);
        })
        .catch(() => setLoadingManagers(false));
    }
  }, [open, affiliateType]);

  // Set default commission based on type
  useEffect(() => {
    if (affiliateType === 'TL') {
      setCommission('35');
    } else if (affiliateType === 'MANAGER') {
      setCommission('30');
    } else {
      setCommission('25');
    }
  }, [affiliateType]);

  const createAffiliate = () => {
    startTransition(async () => {
      const pct = Number(commission);
      const res = await adminCreateAffiliateManager({
        name,
        username,
        email,
        phone,
        password,
        commissionPercentage: pct,
        affiliateType,
        parentTlId:
          affiliateType === 'MANAGER'
            ? selectedTlId && selectedTlId !== 'none'
              ? selectedTlId
              : undefined
            : undefined,
        parentManagerId:
          affiliateType === 'AFFILIATE'
            ? selectedManagerId && selectedManagerId !== 'none'
              ? selectedManagerId
              : undefined
            : undefined
      });
      if (!res.success) {
        toast.error(res.error || 'Failed');
        return;
      }
      if (res.tlCode) {
        toast.success(`TL created! TL Code: ${res.tlCode}`);
      } else {
        toast.success(`${affiliateType} created successfully`);
      }
      setOpen(false);
      resetForm();
    });
  };

  const resetForm = () => {
    setName('');
    setUsername('');
    setEmail('');
    setPhone('');
    setPassword('');
    setCommission('25');
    setAffiliateType('AFFILIATE');
    setSelectedTlId('');
    setSelectedManagerId('');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Create Affiliate</Button>
      </DialogTrigger>
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <DialogTitle>Create Affiliate</DialogTitle>
        </DialogHeader>
        <div className='grid gap-3'>
          {/* Affiliate Type */}
          <div className='grid gap-1'>
            <Label>Affiliate Type</Label>
            <Select
              value={affiliateType}
              onValueChange={(v) => setAffiliateType(v as any)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='TL'>Team Leader (TL)</SelectItem>
                <SelectItem value='MANAGER'>Affiliate Manager</SelectItem>
                <SelectItem value='AFFILIATE'>Affiliate</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* TL Selection for Manager */}
          {affiliateType === 'MANAGER' && (
            <div className='grid gap-1'>
              <Label>Assign to TL (Optional)</Label>
              <Select value={selectedTlId} onValueChange={setSelectedTlId}>
                <SelectTrigger>
                  <SelectValue
                    placeholder={loadingTls ? 'Loading...' : 'Select TL'}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='none'>No TL (Independent)</SelectItem>
                  {tls.map((tl) => (
                    <SelectItem key={tl.id} value={tl.id}>
                      {tl.name} ({tl.tlCode || tl.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Manager Selection for Affiliate */}
          {affiliateType === 'AFFILIATE' && (
            <div className='grid gap-1'>
              <Label>Assign to Manager (Optional)</Label>
              <Select
                value={selectedManagerId}
                onValueChange={setSelectedManagerId}
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={
                      loadingManagers ? 'Loading...' : 'Select Manager'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='none'>No Manager (Independent)</SelectItem>
                  {managers.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name} ({m.promoCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className='grid gap-1'>
            <Label htmlFor='create-aff-name'>Name</Label>
            <Input
              id='create-aff-name'
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className='grid gap-1'>
            <Label htmlFor='create-aff-username'>Username</Label>
            <Input
              id='create-aff-username'
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className='grid gap-1'>
            <Label htmlFor='create-aff-email'>Email</Label>
            <Input
              id='create-aff-email'
              type='email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className='grid gap-1'>
            <Label htmlFor='create-aff-phone'>Phone</Label>
            <Input
              id='create-aff-phone'
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className='grid gap-1'>
            <Label htmlFor='create-aff-password'>Password</Label>
            <Input
              id='create-aff-password'
              type='password'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className='grid gap-1'>
            <Label htmlFor='create-aff-commission'>Commission % (5-50)</Label>
            <Input
              id='create-aff-commission'
              value={commission}
              onChange={(e) => setCommission(e.target.value)}
            />
          </div>
          <Button onClick={createAffiliate} disabled={isPending}>
            {isPending
              ? 'Creating...'
              : `Create ${affiliateType === 'TL' ? 'Team Leader' : affiliateType === 'MANAGER' ? 'Manager' : 'Affiliate'}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
