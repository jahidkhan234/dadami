'use client';

import { useCallback, useEffect, useRef } from 'react';

import { cancelPayment } from '@/lib/actions/verify-payment-action-new';
import { PaymentInstructions } from './payment-instructions';

export function PaymentInstructionsClient(props: any) {
  const { token, transactionId } = props;
  const cancellingRef = useRef(false);

  const handleCancel = useCallback(
    async (options?: { skipServer?: boolean }) => {
      if (cancellingRef.current) return;
      cancellingRef.current = true;
      try {
        if (!options?.skipServer) {
          await cancelPayment({ token, transactionId });
        }
      } catch (error) {
        console.error('cancelPayment error', error);
      } finally {
        window.location.replace(`/payment/cancel?txn=${transactionId}`);
      }
    },
    [token, transactionId]
  );

  const handleSuccess = useCallback(() => {
    cancellingRef.current = true;
    window.location.replace(`/payment/success?txn=${transactionId}`);
  }, [transactionId]);

  useEffect(() => {
    const onBack = () => {
      handleCancel();
    };

    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, [handleCancel]);

  return (
    <PaymentInstructions
      {...props}
      onSuccess={handleSuccess}
      onCancel={handleCancel}
      onBack={handleCancel}
    />
  );
}
