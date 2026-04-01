import { z } from 'zod';

export const WithdrawalSchema = z
  .object({
    amount: z
      .string()
      .min(1, 'Amount is required')
      .refine(
        (val) => !isNaN(Number(val)) && Number(val) > 0,
        'Please enter a valid amount'
      )
      .refine((val) => Number(val) >= 300, 'Minimum withdrawal amount is ৳300'),
    channel: z.enum(
      [
        'BKASH',
        'NAGAD',
        'ROCKET',
        'UPAY',
        'BANK',
        'BINANCE',
        'OK_WALLET',
        'SURE_CASH',
        'BTC',
        'ETH',
        'USDT',
        'BNB'
      ],
      {
        required_error: 'Please select a withdrawal method'
      }
    ),
    accountNumber: z.string().min(1, 'Account number is required'),
    accountName: z.string().optional(),
    bankName: z.string().optional(),
    bankBranch: z.string().optional(),
    bankRoutingNumber: z.string().optional(),
    network: z.string().optional()
  })
  .refine(
    (data) => {
      // Mobile Banking validation (MFS channels)
      const mfsChannels = [
        'BKASH',
        'NAGAD',
        'ROCKET',
        'UPAY',
        'OK_WALLET',
        'SURE_CASH'
      ];
      if (mfsChannels.includes(data.channel)) {
        if (data.accountNumber.length !== 11) return false;
        if (!data.accountNumber.startsWith('01')) return false;
        if (Number(data.amount) < 300) return false;
        if (Number(data.amount) > 25000) return false;
      }
      return true;
    },
    {
      message: 'Mobile number must be 11 digits starting with 01',
      path: ['accountNumber']
    }
  )
  .refine(
    (data) => {
      // Bank validation
      if (data.channel === 'BANK') {
        if (!data.bankName || data.bankName.trim().length < 2) {
          return false;
        }
        if (!data.bankBranch || data.bankBranch.trim().length < 2) {
          return false;
        }
        if (
          !data.bankRoutingNumber ||
          data.bankRoutingNumber.trim().length < 3
        ) {
          return false;
        }
      }
      return true;
    },
    {
      message:
        'Bank name, branch, and routing number are required for bank transfers',
      path: ['bankName']
    }
  )
  .refine(
    (data) => {
      // Crypto validation
      const cryptoChannels = ['BINANCE', 'BTC', 'ETH', 'USDT', 'BNB'];
      if (cryptoChannels.includes(data.channel)) {
        // Network is required for crypto
        if (!data.network || data.network.trim().length < 1) {
          return false;
        }
        // Wallet address validation
        if (data.accountNumber.length < 10) {
          return false;
        }
        // Amount limits for crypto
        if (Number(data.amount) < 300) return false;
        if (Number(data.amount) > 100000) return false;
      }
      return true;
    },
    {
      message: 'Network is required for crypto withdrawals',
      path: ['network']
    }
  )
  .refine(
    (data) => {
      // Account name validation - required for BANK and CRYPTO, optional for MFS
      const bankChannels = ['BANK'];
      const cryptoChannels = ['BINANCE', 'BTC', 'ETH', 'USDT', 'BNB'];

      if (
        bankChannels.includes(data.channel) ||
        cryptoChannels.includes(data.channel)
      ) {
        if (!data.accountName || data.accountName.trim().length < 2) {
          return false;
        }
      }
      return true;
    },
    {
      message: 'Account name is required for bank and crypto withdrawals',
      path: ['accountName']
    }
  );

export type WithdrawalFormData = z.infer<typeof WithdrawalSchema>;
