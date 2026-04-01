'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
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
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import {
  agentDepositToUser,
  agentDepositToSelf
} from '@/lib/actions/agent.actions';
import { Channel } from '@prisma/client';
import { useSession } from 'next-auth/react';

interface DepositFormProps {
  onSuccess: () => void;
}

export default function DepositForm({ onSuccess }: DepositFormProps) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [isSelfDeposit, setIsSelfDeposit] = useState(false);
  const [formData, setFormData] = useState({
    userId: '',
    amount: '',
    method: 'BKASH' as Channel,
    reference: '',
    description: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session?.user?.id) {
      toast.error('Session not found');
      return;
    }

    if (!formData.amount || !formData.reference) {
      toast.error('Please fill in all required fields');
      return;
    }

    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      let result;

      if (isSelfDeposit) {
        result = await agentDepositToSelf(session.user.id, {
          amount,
          method: formData.method,
          reference: formData.reference,
          description: formData.description
        });
      } else {
        if (!formData.userId) {
          toast.error('Please enter user ID for deposit');
          return;
        }

        result = await agentDepositToUser(session.user.id, {
          userId: formData.userId,
          amount,
          method: formData.method,
          reference: formData.reference,
          description: formData.description
        });
      }

      if (result.success) {
        toast.success(result.message);
        setFormData({
          userId: '',
          amount: '',
          method: 'BKASH',
          reference: '',
          description: ''
        });
        onSuccess();
      } else {
        toast.error(result.error || 'Failed to process deposit');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      <div className='flex items-center space-x-2'>
        <Switch
          id='self-deposit'
          checked={isSelfDeposit}
          onCheckedChange={setIsSelfDeposit}
        />
        <Label htmlFor='self-deposit'>Deposit to own account</Label>
      </div>

      {!isSelfDeposit && (
        <div className='space-y-2'>
          <Label htmlFor='userId'>User ID *</Label>
          <Input
            id='userId'
            placeholder='Enter user ID to deposit to'
            value={formData.userId}
            onChange={(e) => handleInputChange('userId', e.target.value)}
            required={!isSelfDeposit}
          />
        </div>
      )}

      <div className='grid grid-cols-2 gap-4'>
        <div className='space-y-2'>
          <Label htmlFor='amount'>Amount *</Label>
          <Input
            id='amount'
            type='number'
            placeholder='0.00'
            step='0.01'
            min='0'
            value={formData.amount}
            onChange={(e) => handleInputChange('amount', e.target.value)}
            required
          />
        </div>

        <div className='space-y-2'>
          <Label htmlFor='method'>Payment Method *</Label>
          <Select
            value={formData.method}
            onValueChange={(value) => handleInputChange('method', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder='Select method' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='BKASH'>Bkash</SelectItem>
              <SelectItem value='NAGAD'>Nagad</SelectItem>
              <SelectItem value='ROCKET'>Rocket</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className='space-y-2'>
        <Label htmlFor='reference'>Transaction Reference *</Label>
        <Input
          id='reference'
          placeholder='Enter transaction reference'
          value={formData.reference}
          onChange={(e) => handleInputChange('reference', e.target.value)}
          required
        />
      </div>

      <div className='space-y-2'>
        <Label htmlFor='description'>Description (Optional)</Label>
        <Textarea
          id='description'
          placeholder='Enter description for this deposit'
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={3}
        />
      </div>

      <Button type='submit' disabled={loading} className='w-full'>
        {loading
          ? 'Processing...'
          : `Process ${isSelfDeposit ? 'Self-' : ''}Deposit`}
      </Button>

      <Card className='bg-muted/50'>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm'>Important Notes</CardTitle>
        </CardHeader>
        <CardContent className='text-muted-foreground space-y-1 text-xs'>
          <p>• Ensure you have sufficient balance before processing deposits</p>
          <p>
            • Commission will be automatically calculated and added to your
            account
          </p>
          <p>• All transactions are recorded and can be tracked</p>
          <p>• Keep transaction references for verification purposes</p>
        </CardContent>
      </Card>
    </form>
  );
}
