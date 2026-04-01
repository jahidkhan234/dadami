'use client';

import { ImageUploader } from '@/components/image-uploader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { createPaymentID, updatePaymentID } from '@/lib/actions/pay.id.actions';
import { Currency } from '@prisma/client';

import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface PaymentFormData {
  id?: string;
  name: string;
  description: string;
  network: string;
  walletAddress: string;
  qrCode: string;
  currency: Currency;
  benefits: string[];
  instructions: string[];
  isActive: boolean;
}

interface PaymentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: PaymentFormData | null;
}

const CURRENCIES: Currency[] = ['USDT', 'USD', 'BDT', 'BTC', 'ETH', 'BNB'];

export function PaymentForm({
  isOpen,
  onClose,
  onSuccess,
  initialData
}: PaymentFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<PaymentFormData>({
    name: '',
    description: '',
    network: '',
    walletAddress: '',
    qrCode: '',
    currency: 'USDT',
    benefits: [],
    instructions: [],
    isActive: false
  });

  const [benefitInput, setBenefitInput] = useState('');
  const [instructionInput, setInstructionInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          ...initialData,
          description: initialData.description || '',
          network: initialData.network || '',
          qrCode: initialData.qrCode || ''
        });
      } else {
        setFormData({
          name: '',
          description: '',
          network: '',
          walletAddress: '',
          qrCode: '',
          currency: 'USDT',
          benefits: [],
          instructions: [],
          isActive: false
        });
      }
      setBenefitInput('');
      setInstructionInput('');
    }
  }, [initialData, isOpen]);

  const addBenefit = () => {
    if (benefitInput.trim()) {
      setFormData({
        ...formData,
        benefits: [...formData.benefits, benefitInput.trim()]
      });
      setBenefitInput('');
    }
  };

  const removeBenefit = (index: number) => {
    setFormData({
      ...formData,
      benefits: formData.benefits.filter((_, i) => i !== index)
    });
  };

  const addInstruction = () => {
    if (instructionInput.trim()) {
      setFormData({
        ...formData,
        instructions: [...formData.instructions, instructionInput.trim()]
      });
      setInstructionInput('');
    }
  };

  const removeInstruction = (index: number) => {
    setFormData({
      ...formData,
      instructions: formData.instructions.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { id, ...payload } = formData;
      const submitData = {
        ...payload,
        qrCode: payload.qrCode || undefined,
        description: payload.description || undefined,
        network: payload.network || undefined
      };

      let result;
      if (initialData?.id) {
        result = await updatePaymentID(initialData.id, submitData);
      } else {
        result = await createPaymentID(submitData);
      }

      if (!result.success) {
        throw new Error(result.error || 'Failed to save payment ID');
      }

      toast.success(
        initialData?.id
          ? 'Payment ID updated successfully'
          : 'Payment ID created successfully'
      );
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving payment ID:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to save payment ID'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side='right' className='h-full w-full gap-0 sm:max-w-sm'>
        <SheetHeader>
          <SheetTitle>
            {initialData ? 'Edit Payment ID' : 'Create New Payment ID'}
          </SheetTitle>
          <SheetDescription>
            {initialData
              ? 'Update payment ID information'
              : 'Add a new payment method for top-ups'}
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className='h-[calc(100vh-100px)]'>
          <form onSubmit={handleSubmit} className='space-y-2 p-4'>
            {/* Name */}
            <div className='space-y-2'>
              <Label htmlFor='name'>Payment Name *</Label>
              <Input
                id='name'
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder='e.g., Binance Pay'
                required
              />
            </div>

            {/* Description */}
            <div className='space-y-2'>
              <Label htmlFor='description'>Description</Label>
              <Textarea
                id='description'
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder='Payment method description'
                rows={2}
              />
            </div>

            {/* Network */}
            <div className='space-y-2'>
              <Label htmlFor='network'>Network</Label>
              <Input
                id='network'
                value={formData.network}
                onChange={(e) =>
                  setFormData({ ...formData, network: e.target.value })
                }
                placeholder='e.g., BEP20, ERC20, TRC20'
              />
            </div>

            {/* Wallet Address */}
            <div className='space-y-2'>
              <Label htmlFor='walletAddress'>Wallet Address *</Label>
              <Input
                id='walletAddress'
                value={formData.walletAddress}
                onChange={(e) =>
                  setFormData({ ...formData, walletAddress: e.target.value })
                }
                placeholder='Enter wallet address'
                required
              />
            </div>

            {/* QR Code Upload */}
            <div className='mt-1 space-y-2'>
              <Label>QR Code Image</Label>
              {formData.qrCode ? (
                <div className='space-y-2'>
                  <div className='relative inline-block'>
                    <img
                      src={formData.qrCode}
                      alt='QR Code Preview'
                      className='h-32 w-32 rounded-lg border object-cover'
                    />
                    <Button
                      type='button'
                      variant='destructive'
                      size='sm'
                      className='absolute -top-2 -right-2 h-6 w-6 rounded-full p-0'
                      onClick={() => setFormData({ ...formData, qrCode: '' })}
                    >
                      <X className='h-3 w-3' />
                    </Button>
                  </div>
                  <div>
                    <Label htmlFor='qrCode'>QR Code URL</Label>
                    <Input
                      id='qrCode'
                      type='url'
                      value={formData.qrCode}
                      onChange={(e) =>
                        setFormData({ ...formData, qrCode: e.target.value })
                      }
                      placeholder='QR Code URL'
                    />
                  </div>
                </div>
              ) : (
                <ImageUploader
                  title='Upload QR Code'
                  onUpload={(url) => setFormData({ ...formData, qrCode: url })}
                  accept='image/*'
                  maxSize={5}
                />
              )}
            </div>

            {/* Currency */}
            <div className='space-y-2'>
              <Label htmlFor='currency'>Currency *</Label>
              <Select
                value={formData.currency}
                onValueChange={(value) =>
                  setFormData({ ...formData, currency: value as Currency })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((curr) => (
                    <SelectItem key={curr} value={curr}>
                      {curr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Benefits */}
            <div className='space-y-2'>
              <Label>Benefits</Label>
              <div className='flex gap-2'>
                <Input
                  value={benefitInput}
                  onChange={(e) => setBenefitInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addBenefit();
                    }
                  }}
                  placeholder='Add benefit (e.g., Instant transfer)'
                />
                <Button type='button' onClick={addBenefit} variant='outline'>
                  Add
                </Button>
              </div>
              {formData.benefits.length > 0 && (
                <div className='mt-2 flex flex-wrap gap-2'>
                  {formData.benefits.map((benefit, idx) => (
                    <span
                      key={idx}
                      className='flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                    >
                      {benefit}
                      <button
                        type='button'
                        onClick={() => removeBenefit(idx)}
                        className='ml-1 hover:text-blue-600 dark:hover:text-blue-200'
                      >
                        <X className='h-3 w-3' />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Instructions */}
            <div className='space-y-2'>
              <Label>Instructions</Label>
              <div className='flex gap-2'>
                <Input
                  value={instructionInput}
                  onChange={(e) => setInstructionInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addInstruction();
                    }
                  }}
                  placeholder='Add instruction step'
                />
                <Button
                  type='button'
                  onClick={addInstruction}
                  variant='outline'
                >
                  Add
                </Button>
              </div>
              {formData.instructions.length > 0 && (
                <ol className='mt-2 space-y-1'>
                  {formData.instructions.map((instruction, idx) => (
                    <li
                      key={idx}
                      className='flex items-center justify-between rounded-md bg-gray-100 px-3 py-2 text-sm dark:bg-gray-800'
                    >
                      <span>
                        {idx + 1}. {instruction}
                      </span>
                      <button
                        type='button'
                        onClick={() => removeInstruction(idx)}
                        className='ml-2 hover:text-red-600'
                      >
                        <X className='h-3 w-3' />
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {/* Active Toggle */}
            <div className='flex items-center gap-2 space-y-2'>
              <input
                type='checkbox'
                id='isActive'
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData({ ...formData, isActive: e.target.checked })
                }
                className='h-4 w-4 rounded border-gray-300'
              />
              <Label htmlFor='isActive' className='cursor-pointer'>
                Set as active payment method (will deactivate others)
              </Label>
            </div>

            {/* Actions */}
            <div className='flex justify-end gap-2 pt-4'>
              <Button
                type='button'
                variant='outline'
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={loading}>
                {loading ? 'Saving...' : initialData ? 'Update' : 'Create'}
              </Button>
            </div>
          </form>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
