// 'use client';

// import { useEffect, useState, Suspense } from 'react';
// import { useRouter, useSearchParams } from 'next/navigation';
// import { Button } from '@/components/ui/button';
// import { Card, CardContent } from '@/components/ui/card';
// import { CheckCircle2 } from 'lucide-react';
// import { getTransaction } from '../_components/lib/actions';
// import type { Transaction } from '../_components/lib/types';
// import { Spinner } from '@/components/ui/spinner';

// function SuccessContent() {
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const [transaction, setTransaction] = useState<Transaction | null>(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     const txnId = searchParams.get('txn');
//     if (!txnId) {
//       router.push('/');
//       return;
//     }

//     const fetchTransaction = async () => {
//       const txn = await getTransaction(txnId);
//       if (!txn || txn.status !== 'VERIFIED') {
//         router.push('/');
//         return;
//       }
//       setTransaction(txn);
//       setLoading(false);
//     };

//     fetchTransaction();
//   }, [searchParams, router]);

//   const handleComplete = () => {
//     router.push('/');
//   };

//   if (loading) {
//     return (
//       <div className='dark:to-background flex min-h-screen items-center justify-center bg-gradient-to-b from-green-50 to-white dark:from-green-950/20'>
//         <Spinner className='size-8 text-green-600' />
//       </div>
//     );
//   }

//   if (!transaction) {
//     return null;
//   }

//   return (
//     <div className='dark:to-background flex min-h-screen items-center justify-center bg-gradient-to-b from-green-50 to-white p-4 dark:from-green-950/20'>
//       <div className='mx-auto w-full max-w-md space-y-6'>
//         <Card className='border-green-200 dark:border-green-800'>
//           <CardContent className='space-y-6 pt-12 pb-8 text-center'>
//             <div className='flex justify-center'>
//               <div className='rounded-full bg-green-100 p-6 dark:bg-green-900/30'>
//                 <CheckCircle2 className='size-16 text-green-600 dark:text-green-400' />
//               </div>
//             </div>

//             <div className='space-y-2'>
//               <h1 className='text-2xl font-bold text-green-600 dark:text-green-400'>
//                 Payment Verified!
//               </h1>
//               <p className='text-muted-foreground'>
//                 Your deposit has been successfully processed
//               </p>
//             </div>

//             <div className='space-y-3 rounded-lg bg-green-50 p-6 dark:bg-green-950/30'>
//               <div>
//                 <p className='text-muted-foreground text-sm'>Amount</p>
//                 <p className='text-3xl font-bold text-green-600 dark:text-green-400'>
//                   ৳{transaction.amount.toLocaleString()}
//                 </p>
//               </div>
//               <div>
//                 <p className='text-muted-foreground text-sm'>Transaction ID</p>
//                 <p className='font-mono text-sm font-semibold'>
//                   {transaction.id}
//                 </p>
//               </div>
//               {transaction.trxId && (
//                 <div>
//                   <p className='text-muted-foreground text-sm'>TRX ID</p>
//                   <p className='font-mono text-sm font-semibold'>
//                     {transaction.trxId}
//                   </p>
//                 </div>
//               )}
//             </div>

//             <Button
//               size='lg'
//               onClick={handleComplete}
//               className='w-full bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700'
//             >
//               Done
//             </Button>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }

// export default function SuccessPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className='dark:to-background flex min-h-screen items-center justify-center bg-gradient-to-b from-green-50 to-white dark:from-green-950/20'>
//           <Spinner className='size-8 text-green-600' />
//         </div>
//       }
//     >
//       <SuccessContent />
//     </Suspense>
//   );
// }

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { prisma } from '@/lib/db';
import { TransactionStatus } from '@prisma/client';
import { CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

type SuccessPageProps = {
  searchParams: {
    txn?: string;
  };
};

const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

function formatDate(value?: Date | string | null) {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-BD', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

function extractMetadata(metadata: unknown) {
  if (!metadata || typeof metadata !== 'object') {
    return {};
  }
  try {
    return JSON.parse(JSON.stringify(metadata));
  } catch {
    return {};
  }
}

export default async function SuccessPage({ searchParams }: SuccessPageProps) {
  const txnId = searchParams?.txn;

  if (!txnId) {
    redirect('/');
  }

  const transaction = await prisma.transaction.findUnique({
    where: { id: txnId },
    include: {
      smsLogs: {
        orderBy: {
          processedAt: 'desc'
        },
        take: 1
      }
    }
  });

  if (!transaction) {
    redirect('/');
  }

  if (transaction.status !== TransactionStatus.SUCCESS) {
    redirect(`/payment/cancel?txn=${txnId}`);
  }

  const metadata = extractMetadata(transaction.metadata) as Record<string, any>;
  const smsLog = transaction.smsLogs[0];
  const amount = transaction.amount.toNumber();
  const payerPhone = metadata.payerPhone ?? smsLog?.detectedPayer ?? '—';
  const providerTrx = transaction.providerTxnId ?? smsLog?.detectedTrx ?? '—';
  const verifiedAt =
    metadata.verifiedAt ??
    transaction.processedAt ??
    smsLog?.processedAt ??
    null;
  const accountNumber = metadata.accountNumber ?? '—';

  return (
    <div className='dark:to-background flex min-h-screen items-center justify-center bg-linear-to-b from-green-50 to-white p-4 dark:from-green-950/20'>
      <div className='mx-auto w-full max-w-md space-y-6'>
        <Card className='border-green-200 dark:border-green-800'>
          <CardContent className='space-y-6 pt-12 pb-8 text-center'>
            <div className='flex justify-center'>
              <div className='rounded-full bg-green-100 p-6 dark:bg-green-900/30'>
                <CheckCircle2 className='size-16 text-green-600 dark:text-green-400' />
              </div>
            </div>

            <div className='space-y-2'>
              <h1 className='text-2xl font-bold text-green-600 dark:text-green-400'>
                Payment Verified!
              </h1>
              <p className='text-muted-foreground'>
                Your deposit has been added to your wallet.
              </p>
            </div>

            <div className='space-y-4 rounded-lg bg-green-50 p-6 text-left dark:bg-green-950/30'>
              <div>
                <p className='text-muted-foreground text-sm'>Amount</p>
                <p className='text-3xl font-bold text-green-600 dark:text-green-400'>
                  ৳{amountFormatter.format(amount)}
                </p>
              </div>
              <div className='grid gap-3 text-sm'>
                <div>
                  <p className='text-muted-foreground'>
                    Platform Transaction ID
                  </p>
                  <p className='font-mono text-sm font-semibold break-all'>
                    {transaction.id}
                  </p>
                </div>
                <div>
                  <p className='text-muted-foreground'>Provider TRX ID</p>
                  <p className='font-mono text-sm font-semibold break-all'>
                    {providerTrx}
                  </p>
                </div>
                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <p className='text-muted-foreground'>Payer Number</p>
                    <p className='font-semibold'>{payerPhone}</p>
                  </div>
                  <div>
                    <p className='text-muted-foreground'>Agent Account</p>
                    <p className='font-semibold'>{accountNumber}</p>
                  </div>
                </div>
                <div>
                  <p className='text-muted-foreground'>Verified At</p>
                  <p className='font-semibold'>{formatDate(verifiedAt)}</p>
                </div>
              </div>
            </div>

            <Button
              size='lg'
              className='w-full bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700'
              asChild
            >
              <Link href='/'>Back to Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
