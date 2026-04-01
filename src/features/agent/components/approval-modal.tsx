'use client';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { IconCheck, IconRefresh } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { TopUpRequestWithAgent } from './top-up-tables/columns';

interface ApprovalModalProps {
  data: TopUpRequestWithAgent;
  approvalModalOpen: boolean;
  setApprovalModalOpen: (open: boolean) => void;
}

export const ApprovalModal = ({
  data,
  approvalModalOpen,
  setApprovalModalOpen
}: ApprovalModalProps) => {
  const USD_TO_BDT_RATE = data.todayUSDToBDTRate;
  const amountUSD = Number(data.amount);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [amountBDTState, setAmountBDTState] = useState(
    amountUSD * USD_TO_BDT_RATE
  );

  const handleVerify = async () => {
    startTransition(async () => {
      try {
        const { verifyAgentTopUp } = await import(
          '@/lib/actions/agent.actions'
        );

        // Fixed: Use amountBDTState instead of undefined amountBDT
        const result = await verifyAgentTopUp(
          data.id,
          true,
          Number(amountBDTState)
        );

        if (result.success) {
          toast.success('টপ-আপ সফলভাবে অনুমোদিত হয়েছে');
          setApprovalModalOpen(false);
          router.refresh();
        } else {
          toast.error('টপ-আপ অনুমোদনে ব্যর্থ হয়েছে');
        }
      } catch (error) {
        toast.error('কিছু একটা ভুল হয়েছে');
      }
    });
  };

  return (
    <Dialog open={approvalModalOpen} onOpenChange={setApprovalModalOpen}>
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <DialogTitle>টপ-আপ অনুমোদন নিশ্চিত করুন</DialogTitle>
          <DialogDescription>
            অনুগ্রহ করে অনুমোদনের আগে টপ-আপের বিবরণ যাচাই করুন।
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4'>
          {/* USD & BDT Inputs */}
          <div className='space-y-3 rounded-lg bg-gray-50 p-4'>
            <div className='grid grid-cols-2 gap-4'>
              <div>
                <p className='text-sm font-medium text-gray-600'>
                  টপ-আপের পরিমাণ (USD)
                </p>
                <p className='text-lg font-semibold'>
                  $ {amountUSD.toFixed(2)}
                </p>
              </div>

              <div>
                <p className='text-sm font-medium text-gray-600'>
                  আজকের রেট (USD → BDT)
                </p>
                <p className='text-lg font-semibold text-yellow-400'>
                  ৳ {USD_TO_BDT_RATE.toFixed(2)}
                </p>
              </div>
            </div>

            <div className='border-t pt-2'>
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium text-gray-600'>
                  মোট পরিমাণ (BDT)
                </p>
                {/* resrt button   */}
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => setAmountBDTState(amountUSD * USD_TO_BDT_RATE)}
                >
                  <IconRefresh className='h-4 w-4' />
                </Button>
              </div>
              <Input
                type='text'
                value={amountBDTState.toString()}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  setAmountBDTState(val ? Number(val) : 0);
                }}
                className='mt-1 text-center font-bold text-green-700'
                inputMode='numeric'
                pattern='[0-9]*'
                step='1'
                min='0'
                max={amountBDTState.toString()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleVerify();
                  }
                }}
              />
            </div>
          </div>

          {/* Additional Info */}
          <div className='space-y-1 text-sm'>
            <p>
              <span className='font-medium'>এজেন্ট:</span>{' '}
              {data.agent?.username || data.agentUserId}
            </p>
            <p>
              <span className='font-medium'>পদ্ধতি:</span> {data.method}
            </p>
            <p>
              <span className='font-medium'>রেফারেন্স:</span> {data.reference}
            </p>
            <p>
              <span className='font-medium'>কারেন্সি:</span> {data.currency}
            </p>
          </div>

          {/* Note */}
          <div className='rounded-lg bg-blue-50 p-3'>
            <p className='text-sm text-blue-800'>
              <strong>নোট:</strong> এই টপ-আপ অনুমোদন করলে এজেন্টের ওয়ালেটে ৳
              {/* Fixed: Use amountBDTState instead of amountBDT */}
              {amountBDTState.toLocaleString()} যোগ হবে।
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={() => setApprovalModalOpen(false)}>
            বাতিল
          </Button>
          <Button
            onClick={handleVerify}
            disabled={isPending}
            className='bg-green-600 hover:bg-green-700'
          >
            <IconCheck className='mr-2 h-4 w-4' />
            অনুমোদন নিশ্চিত করুন
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
