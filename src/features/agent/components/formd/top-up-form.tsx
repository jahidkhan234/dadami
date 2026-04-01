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
import { toast } from 'sonner';
import { agentTopUpBalance } from '@/lib/actions/agent.actions';
import { useSession } from 'next-auth/react';

interface TopUpFormProps {
  onSuccess: () => void;
}

export default function TopUpForm({ onSuccess }: TopUpFormProps) {
  const { data: session } = useSession();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    method: 'BINANCE' as 'BINANCE' | 'BANK',
    amount: '',
    reference: '',
    evidenceUrl: ''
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
      const result = await agentTopUpBalance(session.user.id, {
        method: formData.method,
        amount,
        reference: formData.reference,
        evidenceUrl: formData.evidenceUrl || undefined
      });

      if (result.success) {
        toast.success(result.message);
        setFormData({
          method: 'BINANCE',
          amount: '',
          reference: '',
          evidenceUrl: ''
        });
        onSuccess();
      } else {
        toast.error(result.error || 'Failed to submit top-up request');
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
      <div className='grid grid-cols-2 gap-4'>
        <div className='space-y-2'>
          <Label htmlFor='method'>Top-up Method *</Label>
          <Select
            value={formData.method}
            onValueChange={(value) => handleInputChange('method', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder='Select method' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='BINANCE'>Binance</SelectItem>
              <SelectItem value='BANK'>Bank Transfer</SelectItem>
            </SelectContent>
          </Select>
        </div>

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
      </div>

      <div className='space-y-2'>
        <Label htmlFor='reference'>Transaction Reference *</Label>
        <Input
          id='reference'
          placeholder={
            formData.method === 'BINANCE'
              ? 'Enter Binance transaction ID'
              : 'Enter bank transaction reference'
          }
          value={formData.reference}
          onChange={(e) => handleInputChange('reference', e.target.value)}
          required
        />
      </div>

      <div className='space-y-2'>
        <Label htmlFor='evidenceUrl'>Proof Document URL (Optional)</Label>
        <Input
          id='evidenceUrl'
          type='url'
          placeholder='https://example.com/proof-document.jpg'
          value={formData.evidenceUrl}
          onChange={(e) => handleInputChange('evidenceUrl', e.target.value)}
        />
        <p className='text-muted-foreground text-xs'>
          Upload proof document to a file hosting service and provide the URL
        </p>
      </div>

      <Button type='submit' disabled={loading} className='w-full'>
        {loading ? 'Submitting...' : 'Submit Top-up Request'}
      </Button>

      {/* Method-specific instructions */}
      {formData.method === 'BINANCE' && (
        <Card className='border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20'>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm text-blue-800 dark:text-blue-200'>
              Binance Instructions
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-1 text-xs text-blue-700 dark:text-blue-300'>
            <p>• Send the exact amount to the provided Binance ID</p>
            <p>• Include the transaction reference in the memo/note field</p>
            <p>• Screenshot the transaction confirmation</p>
            <p>• Upload the screenshot and provide the URL above</p>
          </CardContent>
        </Card>
      )}

      {formData.method === 'BANK' && (
        <Card className='border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/20'>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm text-green-800 dark:text-green-200'>
              Bank Transfer Instructions
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-1 text-xs text-green-700 dark:text-green-300'>
            <p>• Transfer the exact amount to the provided bank account</p>
            <p>
              • Include the transaction reference in the description/memo field
            </p>
            <p>• Screenshot the bank transfer confirmation</p>
            <p>• Upload the screenshot and provide the URL above</p>
          </CardContent>
        </Card>
      )}

      <Card className='bg-muted/50'>
        <CardHeader className='pb-2'>
          <CardTitle className='text-sm'>Important Notes</CardTitle>
        </CardHeader>
        <CardContent className='text-muted-foreground space-y-1 text-xs'>
          <p>• Top-up requests require admin approval before processing</p>
          <p>• Ensure the transaction reference matches exactly</p>
          <p>• Provide clear proof documents for faster approval</p>
          <p>• Processing time: 1-24 hours after approval</p>
        </CardContent>
      </Card>
    </form>
  );
}
