import { PrismaClient } from '@prisma/client';

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error']
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Stub for database check - implement with your actual DB logic
export const checkUserExists = async (
  username: string,
  email: string
): Promise<boolean> => {
  try {
    const user = await prisma.user.findFirst({
      where: {
        AND: [
          { username: username.trim() },
          { email: email.trim().toLowerCase() }
        ]
      }
    });

    return !!user; // Returns true if user exists, false otherwise
  } catch (error) {
    console.error('Database error:', error);
    return false;
  }
};

// Get user by username only (for OTP verification)
export const getUserByUsername = async (username: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        username: username.trim()
      },
      select: {
        email: true,
        username: true
      }
    });

    return user;
  } catch (error) {
    console.error('Database error:', error);
    return null;
  }
};
