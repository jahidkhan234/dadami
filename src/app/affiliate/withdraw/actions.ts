'use server';

import {
  createAffiliateWithdrawRequest,
  getMyAffiliateDashboardData
} from '@/lib/actions/affiliate.actions';
import { revalidatePath } from 'next/cache';

type WithdrawFormState = {
  success: boolean;
  error?: string;
};

const VALID_PAYMENT_METHODS = ['BKASH', 'NAGAD', 'BINANCE', 'ROCKET', 'DIRECT'];

export async function submitAffiliateWithdraw(
  _prevState: WithdrawFormState,
  formData: FormData
): Promise<WithdrawFormState> {
  try {
    const amountRaw = formData.get('amount');
    const accountDetails = formData.get('accountDetails');
    const paymentMethod = formData.get('paymentMethod');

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

    const data = await getMyAffiliateDashboardData();
    if (!data.success) {
      return {
        success: false,
        error: 'Affiliate dashboard not available for this user.'
      };
    }

    await createAffiliateWithdrawRequest({
      marketerId: data.marketer.id,
      amount,
      paymentMethod: String(paymentMethod),
      accountDetails: String(accountDetails),
      accountName: data.marketer.userName ?? 'Affiliate'
    });

    revalidatePath('/affiliate/withdraw');

    return { success: true };
  } catch (error) {
    console.error('submitAffiliateWithdraw error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to submit withdrawal request.'
    };
  }
}
