// 'use client';

// import { Button } from '@/components/ui/button';
// import { Card, CardContent } from '@/components/ui/card';
// import { Spinner } from '@/components/ui/spinner';
// import { XCircle } from 'lucide-react';
// import { useRouter, useSearchParams } from 'next/navigation';
// import { Suspense, useEffect, useState } from 'react';
// import { getTransaction } from '../_components/lib/actions';
// import type { Transaction } from '../_components/lib/types';

// function CancelContent() {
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
//       if (!txn) {
//         router.push('/');
//         return;
//       }
//       setTransaction(txn);
//       setLoading(false);
//     };

//     fetchTransaction();
//   }, [searchParams, router]);

//   const handleTryAgain = () => {
//     router.push('/');
//   };

//   if (loading) {
//     return (
//       <div className='dark:to-background flex min-h-screen items-center justify-center bg-gradient-to-b from-red-50 to-white dark:from-red-950/20'>
//         <Spinner className='size-8 text-red-600' />
//       </div>
//     );
//   }

//   if (!transaction) {
//     return null;
//   }

//   return (
//     <div className='dark:to-background flex min-h-screen items-center justify-center bg-gradient-to-b from-red-50 to-white p-4 dark:from-red-950/20'>
//       <div className='mx-auto w-full max-w-md space-y-6'>
//         <Card className='border-red-200 dark:border-red-800'>
//           <CardContent className='space-y-6 pt-12 pb-8 text-center'>
//             <div className='flex justify-center'>
//               <div className='rounded-full bg-red-100 p-6 dark:bg-red-900/30'>
//                 <XCircle className='size-16 text-red-600 dark:text-red-400' />
//               </div>
//             </div>

//             <div className='space-y-2'>
//               <h1 className='text-2xl font-bold text-red-600 dark:text-red-400'>
//                 Payment Cancelled
//               </h1>
//               <p className='text-muted-foreground'>
//                 Your transaction has been cancelled due to multiple failed
//                 verification attempts
//               </p>
//             </div>

//             <div className='space-y-3 rounded-lg bg-red-50 p-6 dark:bg-red-950/30'>
//               <div>
//                 <p className='text-muted-foreground text-sm'>Amount</p>
//                 <p className='text-2xl font-bold text-red-600 dark:text-red-400'>
//                   ৳{transaction.amount.toLocaleString()}
//                 </p>
//               </div>
//               <div>
//                 <p className='text-muted-foreground text-sm'>Transaction ID</p>
//                 <p className='font-mono text-sm font-semibold'>
//                   {transaction.id}
//                 </p>
//               </div>
//               <div>
//                 <p className='text-muted-foreground text-sm'>Status</p>
//                 <p className='text-sm font-semibold text-red-600 dark:text-red-400'>
//                   CANCELLED
//                 </p>
//               </div>
//             </div>

//             <div className='text-muted-foreground space-y-2 text-sm'>
//               <p>Maximum verification attempts (5) reached.</p>
//               <p>Please start a new transaction if you wish to try again.</p>
//             </div>

//             <Button
//               size='lg'
//               onClick={handleTryAgain}
//               className='w-full'
//               variant='default'
//             >
//               Start New Transaction
//             </Button>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }

// export default function CancelPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className='dark:to-background flex min-h-screen items-center justify-center bg-gradient-to-b from-red-50 to-white dark:from-red-950/20'>
//           <Spinner className='size-8 text-red-600' />
//         </div>
//       }
//     >
//       <CancelContent />
//     </Suspense>
//   );
// }

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { prisma } from '@/lib/db';
import { TransactionStatus } from '@prisma/client';
import { XCircle } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

type CancelPageProps = {
  searchParams: {
    txn?: string;
  };
};

const amountFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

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

export default async function CancelPage({ searchParams }: CancelPageProps) {
  const txnId = searchParams?.txn;

  if (!txnId) {
    redirect('/');
  }

  const transaction = await prisma.transaction.findUnique({
    where: { id: txnId }
  });

  if (!transaction) {
    redirect('/');
  }

  if (transaction.status === TransactionStatus.SUCCESS) {
    redirect(`/payment/success?txn=${txnId}`);
  }

  const metadata = extractMetadata(transaction.metadata) as Record<string, any>;
  const amount = transaction.amount.toNumber();
  const attempts = Number(metadata.verificationAttempts ?? 0);
  const maxAttempts = 4;
  const cancelReason = metadata.cancelReason ?? 'USER_CANCELLED';
  const lastFailure = metadata.lastFailureReason ?? transaction.failureReason;

  const reasonDescription =
    cancelReason === 'MAX_ATTEMPTS'
      ? 'Maximum verification attempts were exceeded for this payment.'
      : 'This payment flow was exited before verification was completed.';

  return (
    <div className='dark:to-background flex min-h-screen items-center justify-center bg-linear-to-b from-red-50 to-white p-4 dark:from-red-950/20'>
      <div className='mx-auto w-full max-w-md space-y-6'>
        <Card className='border-red-200 dark:border-red-800'>
          <CardContent className='space-y-6 pt-12 pb-8 text-center'>
            <div className='flex justify-center'>
              <div className='rounded-full bg-red-100 p-6 dark:bg-red-900/30'>
                <XCircle className='size-16 text-red-600 dark:text-red-400' />
              </div>
            </div>

            <div className='space-y-2'>
              <h1 className='text-2xl font-bold text-red-600 dark:text-red-400'>
                Payment Cancelled
              </h1>
              <p className='text-muted-foreground'>{reasonDescription}</p>
            </div>

            <div className='space-y-4 rounded-lg bg-red-50 p-6 text-left dark:bg-red-950/30'>
              <div>
                <p className='text-muted-foreground text-sm'>Amount</p>
                <p className='text-2xl font-bold text-red-600 dark:text-red-400'>
                  ৳{amountFormatter.format(amount)}
                </p>
              </div>
              <div>
                <p className='text-muted-foreground text-sm'>Transaction ID</p>
                <p className='font-mono text-sm font-semibold break-all'>
                  {transaction.id}
                </p>
              </div>
              <div className='grid grid-cols-2 gap-4 text-sm'>
                <div>
                  <p className='text-muted-foreground'>Status</p>
                  <p className='font-semibold text-red-600 dark:text-red-400'>
                    {transaction.status}
                  </p>
                </div>
                <div>
                  <p className='text-muted-foreground'>Attempts Used</p>
                  <p className='font-semibold'>
                    {attempts}/{maxAttempts}
                  </p>
                </div>
              </div>
              {lastFailure && (
                <div>
                  <p className='text-muted-foreground text-sm'>Last Response</p>
                  <p className='text-sm font-medium'>{lastFailure}</p>
                </div>
              )}
            </div>

            <div className='text-muted-foreground space-y-2 text-sm'>
              <p>
                You can start a new deposit anytime. Please ensure you enter the
                exact TRX ID from the SMS confirmation.
              </p>
              <p>If you need help, contact support with the transaction ID.</p>
            </div>

            <Button size='lg' className='w-full' asChild>
              <Link href='/'>Start New Transaction</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
