'use server';

import { createPartnerWithdrawRequest } from '@/lib/actions/partner.actions';
import { revalidatePath } from 'next/cache';

type WithdrawFormState = {
  success: boolean;
  error?: string;
};

const VALID_PAYMENT_METHODS = ['BKASH', 'NAGAD', 'BINANCE', 'ROCKET', 'DIRECT'];

export async function submitPartnerWithdraw(
  _prevState: WithdrawFormState,
  formData: FormData
): Promise<WithdrawFormState> {
  try {
    const amountRaw = formData.get('amount');
    const accountDetails = formData.get('accountDetails');
    const paymentMethod = formData.get('paymentMethod');
    const accountName = formData.get('accountName') || 'Partner';

    if (!amountRaw || !accountDetails) {
      return {
        success: false,
        error: 'Amount and account details are required.'
      };
    }

    if (
      !paymentMethod ||
      !VALID_PAYMENT_METHODS.includes(String(paymentMethod))
    ) {
      return {
        success: false,
        error:
          'Please select a valid payment method (bKash, Nagad, Rocket, Binance, or Direct).'
      };
    }

    const amount = Number(amountRaw);
    if (Number.isNaN(amount) || amount <= 0) {
      return { success: false, error: 'Please enter a valid amount.' };
    }

    await createPartnerWithdrawRequest({
      amount,
      paymentMethod: String(paymentMethod),
      accountDetails: String(accountDetails),
      accountName: String(accountName)
    });

    revalidatePath('/partner/withdraw');

    return { success: true };
  } catch (error) {
    console.error('submitPartnerWithdraw error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to submit withdrawal request.'
    };
  }
}
