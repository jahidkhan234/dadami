import { validatePaymentToken } from '@/lib/actions/verify-payment-action-new';
import { Channel, MobileBankingType } from '@prisma/client';
import { ErrorState } from './_components/ErrorState';
import { PaymentInstructionsClient } from './_components/payment-instructions-client';

interface PageProps {
  searchParams: Promise<{ token?: string }>;
}
export default async function PaymentPage({ searchParams }: PageProps) {
  const { token } = await searchParams;
  if (!token) return <ErrorState message='Invalid payment link' />;
  const validation = await validatePaymentToken(token);
  if (!validation.valid) {
    return <ErrorState message={validation.error} />;
  }
  const d = validation.data;
  return (
    <div className='min-h-screen bg-gray-300'>
      <div className='container mx-auto max-w-md px-4 py-5'>
        <PaymentInstructionsClient
          token={token}
          transactionId={d.transactionId}
          amount={d.amount}
          provider={d.provider as Channel}
          mobileBankingType={d.mobileBankingType as MobileBankingType}
          agentNumber={d.agentNumber}
          expiresAt={validation.expiresAt}
        />
      </div>
    </div>
  );
}
