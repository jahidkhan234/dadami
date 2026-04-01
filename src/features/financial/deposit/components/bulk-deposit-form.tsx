'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Textarea } from '@/components/ui/textarea';
import { createBulkDeposits } from '@/lib/actions/deposit.actions';
import { User } from '@prisma/client';
import {
  IconDownload,
  IconPlus,
  IconTrash,
  IconUpload
} from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

interface BulkDepositFormProps {
  users: User[];
}

interface DepositEntry {
  userId: string;
  amount: number;
  description?: string;
  paymentMethod?: string;
}

const paymentMethods = [
  { label: 'Bank Transfer', value: 'bank_transfer' },
  { label: 'Cash Deposit', value: 'cash' },
  { label: 'Mobile Banking', value: 'mobile_banking' },
  { label: 'Promotional Credit', value: 'promo' },
  { label: 'Manual Adjustment', value: 'manual' },
  { label: 'Other', value: 'other' }
];

export default function BulkDepositForm({ users }: BulkDepositFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deposits, setDeposits] = useState<DepositEntry[]>([
    { userId: '', amount: 0, description: '', paymentMethod: 'manual' }
  ]);
  const [open, setOpen] = useState(false);

  const addDepositEntry = () => {
    setDeposits([
      ...deposits,
      { userId: '', amount: 0, description: '', paymentMethod: 'manual' }
    ]);
  };

  const removeDepositEntry = (index: number) => {
    if (deposits.length > 1) {
      setDeposits(deposits.filter((_, i) => i !== index));
    }
  };

  const updateDepositEntry = (
    index: number,
    field: keyof DepositEntry,
    value: any
  ) => {
    const updatedDeposits = [...deposits];
    updatedDeposits[index] = { ...updatedDeposits[index], [field]: value };
    setDeposits(updatedDeposits);
  };

  const validateDeposits = () => {
    for (const deposit of deposits) {
      if (!deposit.userId) {
        toast.error('Please select a user for all entries');
        return false;
      }
      if (deposit.amount <= 0) {
        toast.error('All amounts must be greater than 0');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validateDeposits()) return;

    startTransition(async () => {
      try {
        const formData = new FormData();
        formData.append('deposits', JSON.stringify(deposits));

        const result = await createBulkDeposits(formData);

        if (result.success) {
          toast.success(
            `${result.deposits?.length} deposits created successfully!`
          );
          setOpen(false);
          setDeposits([
            { userId: '', amount: 0, description: '', paymentMethod: 'manual' }
          ]);
          router.refresh();
        } else {
          toast.error(result.error || 'Failed to create bulk deposits');
        }
      } catch (error) {
        console.error('Bulk deposit error:', error);
        toast.error('Something went wrong');
      }
    });
  };

  const exportTemplate = () => {
    const template = {
      instructions: 'Fill in the user IDs and amounts, then import this file',
      example: [
        {
          userId: 'user_id_here',
          amount: 100.0,
          description: 'Bulk deposit',
          paymentMethod: 'manual'
        }
      ],
      users: users.map((user) => ({
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email
      }))
    };

    const blob = new Blob([JSON.stringify(template, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulk-deposit-template.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Template downloaded');
  };

  const importFromFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (data.example && Array.isArray(data.example)) {
          setDeposits(data.example);
          toast.success('Data imported successfully');
        } else if (Array.isArray(data)) {
          setDeposits(data);
          toast.success('Data imported successfully');
        } else {
          toast.error('Invalid file format');
        }
      } catch (error) {
        toast.error('Failed to parse JSON file');
      }
    };
    reader.readAsText(file);
  };

  const totalAmount = deposits.reduce(
    (sum, deposit) => sum + (deposit.amount || 0),
    0
  );
  const validDeposits = deposits.filter((d) => d.userId && d.amount > 0).length;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <IconPlus className='mr-2 h-4 w-4' />
          Bulk Deposits
        </Button>
      </DialogTrigger>
      <DialogContent className='max-h-[80vh] max-w-4xl overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Create Bulk Deposits</DialogTitle>
          <DialogDescription>
            Create multiple deposits at once. Maximum 100 deposits per batch.
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-6'>
          {/* Summary */}
          <Card>
            <CardContent className='pt-4'>
              <div className='grid grid-cols-3 gap-4 text-center'>
                <div>
                  <div className='text-2xl font-bold'>{deposits.length}</div>
                  <div className='text-muted-foreground text-sm'>
                    Total Entries
                  </div>
                </div>
                <div>
                  <div className='text-2xl font-bold'>{validDeposits}</div>
                  <div className='text-muted-foreground text-sm'>
                    Valid Entries
                  </div>
                </div>
                <div>
                  <div className='text-2xl font-bold'>
                    ৳{totalAmount.toLocaleString()}
                  </div>
                  <div className='text-muted-foreground text-sm'>
                    Total Amount
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Import/Export Controls */}
          <div className='flex items-center justify-between'>
            <div className='flex gap-2'>
              <Button variant='outline' size='sm' onClick={exportTemplate}>
                <IconDownload className='mr-2 h-4 w-4' />
                Download Template
              </Button>
              <div className='relative'>
                <input
                  type='file'
                  accept='.json'
                  onChange={importFromFile}
                  className='absolute inset-0 h-full w-full cursor-pointer opacity-0'
                />
                <Button variant='outline' size='sm'>
                  <IconUpload className='mr-2 h-4 w-4' />
                  Import JSON
                </Button>
              </div>
            </div>
            <Button variant='outline' size='sm' onClick={addDepositEntry}>
              <IconPlus className='mr-2 h-4 w-4' />
              Add Entry
            </Button>
          </div>

          {/* Deposit Entries */}
          <div className='max-h-96 space-y-4 overflow-y-auto'>
            {deposits.map((deposit, index) => (
              <Card key={index} className='p-4'>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4'>
                  <div>
                    <Label className='text-sm'>User</Label>
                    <Select
                      value={deposit.userId}
                      onValueChange={(value) =>
                        updateDepositEntry(index, 'userId', value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder='Select user' />
                      </SelectTrigger>
                      <SelectContent className='max-h-60'>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            <div className='flex flex-col'>
                              <span className='font-medium'>{user.name}</span>
                              <span className='text-muted-foreground text-xs'>
                                @{user.username}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className='text-sm'>Amount</Label>
                    <Input
                      type='number'
                      step='0.01'
                      min='0.01'
                      placeholder='0.00'
                      value={deposit.amount || ''}
                      onChange={(e) =>
                        updateDepositEntry(
                          index,
                          'amount',
                          parseFloat(e.target.value) || 0
                        )
                      }
                    />
                  </div>

                  <div>
                    <Label className='text-sm'>Payment Method</Label>
                    <Select
                      value={deposit.paymentMethod}
                      onValueChange={(value) =>
                        updateDepositEntry(index, 'paymentMethod', value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {paymentMethods.map((method) => (
                          <SelectItem key={method.value} value={method.value}>
                            {method.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='flex items-end'>
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => removeDepositEntry(index)}
                      disabled={deposits.length === 1}
                      className='w-full'
                    >
                      <IconTrash className='h-4 w-4' />
                    </Button>
                  </div>
                </div>

                <div className='mt-4'>
                  <Label className='text-sm'>Description</Label>
                  <Textarea
                    placeholder='Deposit description (optional)'
                    value={deposit.description || ''}
                    onChange={(e) =>
                      updateDepositEntry(index, 'description', e.target.value)
                    }
                    rows={2}
                  />
                </div>
              </Card>
            ))}
          </div>

          {deposits.length >= 100 && (
            <div className='rounded-md bg-orange-50 p-3 text-sm text-orange-600'>
              Maximum limit of 100 deposits reached. Please submit this batch
              before adding more.
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending || validDeposits === 0}
          >
            {isPending ? 'Creating...' : `Create ${validDeposits} Deposits`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
