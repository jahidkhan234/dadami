import crypto from 'crypto';

// Generate 6-digit OTP
import { prisma } from '../db';

const OTP_EXPIRY_MINUTES = 2;
const VERIFIED_WINDOW_MINUTES = 15;
const MAX_ATTEMPTS = 5;

// Generate 6-digit OTP
export const generateOTP = (): string => {
  return crypto.randomInt(100000, 999999).toString();
};

// Clear OTP-related fields on the user
const clearOtpFields = async (userId: string) => {
  await prisma.user.update({
    where: { id: userId },
    data: {
      otpCode: null,
      otpExpiresAt: null,
      otpAttempts: 0,
      otpVerified: false
    }
  });
};

// Persist OTP on the user record
export const storeOTP = async (
  username: string,
  email: string,
  otp: string
): Promise<boolean> => {
  const trimmedUsername = username.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + OTP_EXPIRY_MINUTES);

  const user = await prisma.user.updateMany({
    where: {
      username: trimmedUsername,
      email: normalizedEmail
    },
    data: {
      otpCode: otp,
      otpExpiresAt: expiresAt,
      otpAttempts: 0,
      otpVerified: false
    }
  });

  return user.count > 0;
};

// Verify OTP from DB, enforce expiry and attempt limits
export const verifyOTP = async (
  username: string,
  otp: string
): Promise<boolean> => {
  const trimmedUsername = username.trim();

  const user = await prisma.user.findUnique({
    where: { username: trimmedUsername },
    select: {
      id: true,
      otpCode: true,
      otpExpiresAt: true,
      otpAttempts: true
    }
  });

  if (!user || !user.otpCode || !user.otpExpiresAt) return false;

  const now = new Date();
  if (now >= user.otpExpiresAt) {
    await clearOtpFields(user.id);
    return false;
  }

  // Too many attempts
  if (user.otpAttempts >= MAX_ATTEMPTS) {
    await clearOtpFields(user.id);
    return false;
  }

  if (user.otpCode !== otp) {
    await prisma.user.update({
      where: { id: user.id },
      data: { otpAttempts: { increment: 1 } }
    });
    return false;
  }

  const verifiedUntil = new Date();
  verifiedUntil.setMinutes(
    verifiedUntil.getMinutes() + VERIFIED_WINDOW_MINUTES
  );

  await prisma.user.update({
    where: { id: user.id },
    data: {
      otpCode: null,
      otpAttempts: 0,
      otpExpiresAt: verifiedUntil, // reuse for verification window
      otpVerified: true
    }
  });

  return true;
};

// Mark a username as OTP-verified manually (OTP-only reset flow)
export const markOtpVerified = async (username: string): Promise<void> => {
  const trimmedUsername = username.trim();
  const verifiedUntil = new Date();
  verifiedUntil.setMinutes(
    verifiedUntil.getMinutes() + VERIFIED_WINDOW_MINUTES
  );

  await prisma.user.updateMany({
    where: { username: trimmedUsername },
    data: {
      otpVerified: true,
      otpExpiresAt: verifiedUntil,
      otpCode: null,
      otpAttempts: 0
    }
  });
};

// Check & consume OTP verification flag
export const consumeOtpVerification = async (
  username: string
): Promise<boolean> => {
  const trimmedUsername = username.trim();

  const user = await prisma.user.findUnique({
    where: { username: trimmedUsername },
    select: { id: true, otpVerified: true, otpExpiresAt: true }
  });

  if (!user || !user.otpVerified || !user.otpExpiresAt) return false;

  const now = new Date();
  const stillValid = now < user.otpExpiresAt;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      otpVerified: false,
      otpExpiresAt: null,
      otpCode: null,
      otpAttempts: 0
    }
  });

  return stillValid;
};

// Legacy token-based flow stored on the same fields
export const storeVerificationToken = async (
  token: string,
  username: string,
  email: string
): Promise<void> => {
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + VERIFIED_WINDOW_MINUTES);

  await prisma.user.updateMany({
    where: {
      username: username.trim(),
      email: email.trim().toLowerCase()
    },
    data: {
      otpCode: token,
      otpExpiresAt: expiresAt,
      otpAttempts: 0,
      otpVerified: false
    }
  });
};

export const verifyToken = (
  token: string
): { valid: boolean; username?: string } => {
  const now = new Date();

  // We need async DB access; keep signature but block on sync is impossible.
  // For minimal change, this function should be async, but callers expect sync.
  // Instead, we throw to force callers to update, but to avoid breaking, we
  // provide a best-effort by using deasync-like pattern is not allowed here.
  // So we convert callers to handle async separately.
  throw new Error(
    'verifyToken is now async; use verifyTokenAsync instead for DB-backed tokens.'
  );
};

export const verifyTokenAsync = async (
  token: string
): Promise<{ valid: boolean; username?: string }> => {
  const user = await prisma.user.findFirst({
    where: { otpCode: token },
    select: { username: true, otpExpiresAt: true, id: true }
  });

  if (!user || !user.otpExpiresAt) return { valid: false };

  const now = new Date();
  if (now >= user.otpExpiresAt) {
    await clearOtpFields(user.id);
    return { valid: false };
  }

  return { valid: true, username: user.username };
};

export const consumeToken = (token: string): void => {
  throw new Error(
    'consumeToken is now async; use consumeTokenAsync instead for DB-backed tokens.'
  );
};

export const consumeTokenAsync = async (token: string): Promise<void> => {
  const user = await prisma.user.findFirst({
    where: { otpCode: token },
    select: { id: true }
  });

  if (!user) return;

  await clearOtpFields(user.id);
};
