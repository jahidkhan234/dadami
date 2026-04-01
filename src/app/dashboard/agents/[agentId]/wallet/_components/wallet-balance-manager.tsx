'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  addAgentBalance,
  freezeAgentWallet,
  removeAgentBalance,
  unfreezeAgentWallet
} from '@/lib/actions/agent.actions';
import { Loader2, Minus, Plus, Shield, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface WalletBalanceManagerProps {
  agentId: string;
  adminId: string;
  currentBalance: {
    principal: any;
    commission: any;
  };
  walletStatus: string;
}

export function WalletBalanceManager({
  agentId,
  adminId,
  currentBalance,
  walletStatus
}: WalletBalanceManagerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [operation, setOperation] = useState<
    'add' | 'remove' | 'freeze' | 'unfreeze'
  >('add');
  const [amount, setAmount] = useState('');
  const [targetWallet, setTargetWallet] = useState<'principal' | 'commission'>(
    'principal'
  );
  const [reason, setReason] = useState('');

  const handleOperation = async () => {
    if (!amount && operation !== 'freeze' && operation !== 'unfreeze') {
      toast.error('Please enter an amount');
      return;
    }

    if (!reason.trim()) {
      toast.error('Please provide a reason');
      return;
    }

    setIsLoading(true);

    try {
      let result;
      switch (operation) {
        case 'add':
          result = await addAgentBalance({
            agentId,
            amount: parseFloat(amount),
            targetWallet,
            reason: reason.trim(),
            adminId
          });
          break;
        case 'remove':
          result = await removeAgentBalance({
            agentId,
            amount: parseFloat(amount),
            targetWallet,
            reason: reason.trim(),
            adminId
          });
          break;
        case 'freeze':
          result = await freezeAgentWallet({
            agentId,
            reason: reason.trim(),
            adminId
          });
          break;
        case 'unfreeze':
          result = await unfreezeAgentWallet({
            agentId,
            reason: reason.trim(),
            adminId
          });
          break;
      }

      if (result.success) {
        toast.success(`Operation completed successfully`);
        onBalanceUpdate();
        setAmount('');
        setReason('');
      } else {
        toast.error(result.error || 'Operation failed');
      }
    } catch (error) {
      toast.error('An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const onBalanceUpdate = () => {
    window.location.reload();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <Shield className='h-5 w-5' />
          Wallet Management
        </CardTitle>
        <CardDescription>
          Manage agent wallet balance and status
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Current Balance Display */}
        <div className='grid grid-cols-2 gap-4'>
          <div className='space-y-2'>
            <Label className='text-sm font-medium'>Principal Balance</Label>
            <div className='text-2xl font-bold text-green-600'>
              ৳{currentBalance.principal.toLocaleString()}
            </div>
          </div>
          <div className='space-y-2'>
            <Label className='text-sm font-medium'>Commission Balance</Label>
            <div className='text-2xl font-bold text-blue-600'>
              ৳{currentBalance.commission.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Wallet Status */}
        <div className='flex items-center gap-2'>
          <Label className='text-sm font-medium'>Status:</Label>
          <Badge
            variant={walletStatus === 'ACTIVE' ? 'default' : 'destructive'}
          >
            {walletStatus}
          </Badge>
        </div>

        {/* Operation Selection */}
        <div className='space-y-4'>
          <div className='space-y-2'>
            <Label>Operation</Label>
            <Select
              value={operation}
              onValueChange={(value: any) => setOperation(value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='add'>Add Balance</SelectItem>
                <SelectItem value='remove'>Remove Balance</SelectItem>
                <SelectItem value='freeze'>Freeze Wallet</SelectItem>
                <SelectItem value='unfreeze'>Unfreeze Wallet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Amount Input (only for add/remove) */}
          {(operation === 'add' || operation === 'remove') && (
            <div className='space-y-2'>
              <Label>Amount</Label>
              <Input
                type='number'
                placeholder='Enter amount'
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min='0'
                step='0.01'
              />
            </div>
          )}

          {/* Target Wallet Selection (only for add/remove) */}
          {(operation === 'add' || operation === 'remove') && (
            <div className='space-y-2'>
              <Label>Target Wallet</Label>
              <Select
                value={targetWallet}
                onValueChange={(value: any) => setTargetWallet(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='principal'>Principal Balance</SelectItem>
                  <SelectItem value='commission'>Commission Balance</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Reason Input */}
          <div className='space-y-2'>
            <Label>Reason</Label>
            <Textarea
              placeholder='Enter reason for this operation'
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          {/* Action Button */}
          <Button
            onClick={handleOperation}
            disabled={isLoading}
            className='w-full'
            variant={
              operation === 'remove' || operation === 'freeze'
                ? 'destructive'
                : 'default'
            }
          >
            {isLoading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <>
                {operation === 'add' && <Plus className='mr-2 h-4 w-4' />}
                {operation === 'remove' && <Minus className='mr-2 h-4 w-4' />}
                {operation === 'freeze' && <Shield className='mr-2 h-4 w-4' />}
                {operation === 'unfreeze' && (
                  <ShieldOff className='mr-2 h-4 w-4' />
                )}
              </>
            )}
            {operation === 'add' && 'Add Balance'}
            {operation === 'remove' && 'Remove Balance'}
            {operation === 'freeze' && 'Freeze Wallet'}
            {operation === 'unfreeze' && 'Unfreeze Wallet'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
