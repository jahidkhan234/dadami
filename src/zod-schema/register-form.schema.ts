import { z } from 'zod';

export const SignupBonusTypeEnum = z.enum(['NONE', 'SPORTSBOOK', 'CASINO']);
export type SignupBonusType = z.infer<typeof SignupBonusTypeEnum>;

export const registerFormSchema = z.object({
  // full name
  name: z.string().min(2, 'Full name is required'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores allowed'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Must contain uppercase, lowercase, and number'
    ),
  currency: z.string().optional().default('BDT'),
  promoCode: z.string().optional(),
  signupBonus: SignupBonusTypeEnum.optional().default('NONE')
});
