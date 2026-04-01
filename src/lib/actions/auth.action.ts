'use server';

import { Currency, SignupBonusType } from '@prisma/client';
import { auth } from 'auth';
import bcrypt from 'bcryptjs';
import { prisma } from '../db';

export async function createUser(userData: {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  currency: Currency;
  myReferralCode: string;
  promoCode?: string | null;
  referralCode?: string | null;
  signupBonus?: SignupBonusType;
}) {
  try {
    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: userData.email }, { username: userData.username }]
      }
    });

    if (existingUser) {
      if (existingUser.email === userData.email) {
        throw new Error('User with this email already exists');
      }
      if (existingUser.username === userData.username) {
        throw new Error('User with this username already exists');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12);

    // Create new user
    const newUser = await prisma.user.create({
      data: {
        name: userData.name,
        username: userData.username,
        email: userData.email,
        phone: userData.phone,
        password: hashedPassword,
        currency: userData.currency,
        myReferralCode: userData.myReferralCode,
        usedReferralCode: userData.referralCode || null,
        selectedSignupBonus: userData.signupBonus || 'NONE',
        signupBonusClaimed: false
      }
    });

    await prisma.wallet.create({
      data: {
        userId: newUser.id,
        balance: 0.0
      }
    });

    // Affiliate tracking via promo code (one user -> one affiliate)
    if (userData.promoCode) {
      const code = userData.promoCode.trim().toUpperCase();
      const marketer = await prisma.affiliateMarketer.findFirst({
        where: { promoCode: code, status: 'ACTIVE' },
        select: { id: true, userId: true }
      });

      if (marketer && marketer.userId !== newUser.id) {
        // Will be blocked by AffiliateReferral.referredUserId @unique if already assigned
        await prisma.affiliateReferral.create({
          data: {
            marketerId: marketer.id,
            referredUserId: newUser.id,
            promoCode: code
          }
        });
      }
    }

    if (userData.referralCode) {
      const referrer = await prisma.user.findUnique({
        where: { myReferralCode: userData.referralCode }
      });

      if (referrer) {
        await prisma.referral.create({
          data: {
            referrerId: referrer.id,
            referredUserId: newUser.id,
            referralCode: userData.referralCode,
            status: 'PENDING',
            claimed: false,
            claimedAt: null,
            claimTransactionId: null
          }
        });
      }
    }

    // Handle promo code if provided
    // if (userData.promoCode) {
    //   // Record promo code usage
    //   await prisma.userPromoCode.create({
    //     data: {
    //       userId: newUser.id,
    //       promoCodeId: userData.promoCode.id
    //     }
    //   });

    //   // Update promo code usage count
    //   await prisma.promoCode.update({
    //     where: { id: userData.promoCode.id },
    //     data: { usedCount: { increment: 1 } }
    //   });

    //   // Apply promo code benefits (bonus, discount, etc.)
    //   if (userData.promoCode.discountType === 'AMOUNT') {
    //     // Add bonus to wallet
    //     await prisma.wallet.update({
    //       where: { userId: newUser.id },
    //       data: { balance: { increment: userData.promoCode.discountValue } }
    //     });

    //     // Create bonus record
    //     await prisma.bonus.create({
    //       data: {
    //         userId: newUser.id,
    //         type: 'PROMOTIONAL',
    //         amount: userData.promoCode.discountValue,
    //         currency: userData.promoCode.currency,
    //         status: 'APPROVED',
    //         notes: `Promo code bonus: ${userData.promoCode.code}`
    //       }
    //     });
    //   }
    // }

    return {
      id: newUser.id,
      name: newUser.name,
      username: newUser.username,
      email: newUser.email,
      phone: newUser.phone,
      currency: newUser.currency,
      myReferralCode: newUser.myReferralCode,
      referralCode: userData.referralCode || null
    };
  } catch (error) {
    console.error('Create user error:', error);
    throw error;
  }
}

// Helper function to get user by ID
export async function getUserById(id: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        currency: true,
        createdAt: true
      }
    });
    return user;
  } catch (error) {
    console.error('Get user error:', error);
    throw new Error('Failed to fetch user');
  }
}

// Helper function to update user
export async function updateUser(
  id: string,
  data: Partial<{
    name: string;
    username: string;
    email: string;
    phone: string;
    currency: Currency;
  }>
) {
  try {
    const updatedUser = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        currency: true
      }
    });
    return updatedUser;
  } catch (error) {
    console.error('Update user error:', error);
    throw new Error('Failed to update user');
  }
}

export async function updateUserPassword(
  username: string,
  newPassword: string,
  token?: string
) {
  try {
    const trimmedUsername = username.trim();

    // If token is provided, verify it (legacy token-based flow)
    if (token) {
      const {
        verifyTokenAsync,
        consumeTokenAsync
      } = require('@/lib/utils/otp-utils');
      const verification = await verifyTokenAsync(token);

      if (!verification.valid) {
        throw new Error('Invalid or expired reset token');
      }

      if (verification.username !== trimmedUsername) {
        throw new Error('Token does not match username');
      }

      // Consume token (one-time use)
      await consumeTokenAsync(token);
    } else {
      // OTP-only flow: ensure OTP was verified recently
      const { consumeOtpVerification } = require('@/lib/utils/otp-utils');
      const verified = await consumeOtpVerification(trimmedUsername);
      if (!verified) {
        throw new Error('OTP not verified or expired');
      }
    }

    const user = await prisma.user.findUnique({
      where: { username: trimmedUsername },
      select: { id: true }
    });

    if (!user) return null;

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: { password: hashedPassword },
      select: {
        id: true,
        name: true,
        username: true,
        email: true
      }
    });

    return updatedUser;
  } catch (error) {
    console.error('Reset user password error:', error);
    throw new Error('Failed to reset password');
  }
}

// Current User Profile Data handel user is active and not active then logout and redirect to login page
export async function authCheck() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return {
        success: false,
        error: 'Unauthorized',
        user: null
      };
    }
    const user = await prisma.user.findUnique({
      where: { id: session.user.id }
    });
    if (!user || !user.isActive) {
      return {
        success: false,
        error: 'Unauthorized',
        user: null
      };
    }
    return {
      success: true,
      user
    };
  } catch (error) {
    console.error('Get current user profile error:', error);
    return {
      success: false,
      error: 'Failed to fetch current user profile',
      user: null
    };
  }
}
