import { z } from 'zod';

export const payoutAccountFormSchema = z.object({
  provider: z.enum(['BKASH', 'NAGAD', 'ROCKET', 'UPAY'], {
    required_error: 'Please select a provider'
  }),
  accountLabel: z
    .string()
    .max(60, 'Label must be 60 characters or less')
    .optional()
    .or(z.literal('')),
  accountNumber: z
    .string()
    .min(1, 'Account number is required')
    .min(10, 'Account number must be at least 10 digits')
    .max(20, 'Account number must not exceed 20 digits')
    .regex(/^[0-9]+$/, 'Account number must contain only numbers'),
  accountName: z
    .string()
    .min(1, 'Account name is required')
    .min(2, 'Account name must be at least 2 characters')
    .max(100, 'Account name must not exceed 100 characters')
    .regex(
      /^[a-zA-Z\s]+$/,
      'Account name must contain only letters and spaces'
    ),
  mobileBankingType: z.enum(['AGENT', 'MERCHANT', 'PERSONAL'], {
    required_error: 'Please select a mobile banking type'
  }),
  webhookUrl: z
    .string()
    .url('Please enter a valid URL')
    .optional()
    .or(z.literal('')),
  webhookSecret: z
    .string()
    .min(8, 'Webhook secret must be at least 8 characters')
    .optional()
    .or(z.literal(''))
});

export type PayoutAccountFormData = z.infer<typeof payoutAccountFormSchema>;
