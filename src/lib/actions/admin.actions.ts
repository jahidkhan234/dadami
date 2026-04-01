'use server';

import { Currency, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../db';

// Schema for admin creation/update
const AdminSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  currency: z.nativeEnum(Currency).optional(),
  role: z.nativeEnum(UserRole),
  isActive: z.boolean().optional()
});

const AdminUpdateSchema = AdminSchema.omit({ password: true });

// Get all admin users with pagination and search
export async function getAdmins(params?: {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  isActive?: boolean;
}) {
  try {
    const page = params?.page || 1;
    const limit = params?.limit || 10;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (params?.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { username: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } }
      ];
    }

    if (params?.role) {
      where.role = params.role;
    }

    if (params?.isActive !== undefined) {
      where.isActive = params.isActive;
    }

    const [admins, total] = await Promise.all([
      prisma.user.findMany({
        where: {
          ...where,
          role: {
            in: [
              UserRole.ADMIN,
              UserRole.SUPER_ADMIN,
              UserRole.MARKETER,
              UserRole.ACCOUNTANT
            ]
          }
        },
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          phone: true,
          currency: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          wallet: {
            select: {
              balance: true,
              status: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({
        where: {
          ...where,
          role: {
            in: [
              UserRole.ADMIN,
              UserRole.SUPER_ADMIN,
              UserRole.MARKETER,
              UserRole.ACCOUNTANT
            ]
          }
        }
      })
    ]);

    return {
      admins: admins.map((admin) => ({
        ...admin,
        wallet: admin.wallet
          ? {
              balance: admin.wallet.balance.toNumber(),
              status: admin.wallet.status
            }
          : null
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('Get admins error:', error);
    throw new Error('Failed to fetch admins');
  }
}

// Get admin by ID
export async function getAdminById(id: string) {
  try {
    const admin = await prisma.user.findUnique({
      where: {
        id,
        role: {
          in: [
            UserRole.ADMIN,
            UserRole.SUPER_ADMIN,
            UserRole.MARKETER,
            UserRole.ACCOUNTANT
          ]
        }
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        currency: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        wallet: {
          select: {
            balance: true,
            status: true
          }
        }
      }
    });

    if (!admin) {
      return { success: false, error: 'Admin not found' };
    }

    return {
      success: true,
      admin: {
        ...admin,
        wallet: admin.wallet
          ? {
              balance: admin.wallet.balance.toNumber(),
              status: admin.wallet.status
            }
          : null
      }
    };
  } catch (error) {
    console.error('Get admin by ID error:', error);
    return { success: false, error: 'Failed to fetch admin' };
  }
}

// Create a new admin
export async function createAdminAction(formData: FormData) {
  try {
    const data = {
      name: formData.get('name') as string,
      username: formData.get('username') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      password: formData.get('password') as string,
      currency: formData.get('currency') as string,
      role: formData.get('role') as UserRole,
      isActive: formData.get('isActive') === 'true'
    };

    const validatedData = AdminSchema.parse(data);

    // Validate admin role
    const allowedRoles = [
      UserRole.ADMIN,
      UserRole.SUPER_ADMIN,
      UserRole.MARKETER,
      UserRole.ACCOUNTANT
    ];

    if (
      !allowedRoles.includes(
        validatedData.role as (typeof allowedRoles)[number]
      )
    ) {
      throw new Error('Invalid admin role');
    }

    // Check if admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: {
        OR: [
          { email: validatedData.email },
          { username: validatedData.username }
        ]
      }
    });

    if (existingAdmin) {
      if (existingAdmin.email === validatedData.email) {
        throw new Error('Admin with this email already exists');
      }
      if (existingAdmin.username === validatedData.username) {
        throw new Error('Admin with this username already exists');
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 12);

    // Create admin and wallet in transaction
    const result = await prisma.$transaction(async (tx) => {
      const newAdmin = await tx.user.create({
        data: {
          name: validatedData.name,
          username: validatedData.username,
          email: validatedData.email,
          phone: validatedData.phone,
          password: hashedPassword,
          currency: validatedData.currency,
          role: validatedData.role,
          isActive: validatedData.isActive !== false
        },
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          phone: true,
          currency: true,
          role: true,
          isActive: true
        }
      });

      // Create wallet for the admin
      await tx.wallet.create({
        data: {
          userId: newAdmin.id,
          balance: 0.0,
          currency: validatedData.currency || 'BDT'
        }
      });

      return newAdmin;
    });

    revalidatePath('/dashboard/admins');
    return { success: true, admin: result };
  } catch (error) {
    console.error('Create admin error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create admin'
    };
  }
}

// Update admin
export async function updateAdminAction(id: string, formData: FormData) {
  try {
    const data = {
      name: formData.get('name') as string,
      username: formData.get('username') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      currency: formData.get('currency') as string,
      role: formData.get('role') as UserRole,
      isActive: formData.get('isActive') === 'true'
    };

    const validatedData = AdminUpdateSchema.parse(data);

    // Validate admin role
    const allowedRoles = [
      UserRole.ADMIN,
      UserRole.SUPER_ADMIN,
      UserRole.MARKETER,
      UserRole.ACCOUNTANT
    ];

    if (
      !allowedRoles.includes(
        validatedData.role as (typeof allowedRoles)[number]
      )
    ) {
      throw new Error('Invalid admin role');
    }

    // Check if admin exists and is actually an admin
    const existingAdmin = await prisma.user.findUnique({
      where: {
        id,
        role: {
          in: [
            UserRole.ADMIN,
            UserRole.SUPER_ADMIN,
            UserRole.MARKETER,
            UserRole.ACCOUNTANT
          ]
        }
      }
    });

    if (!existingAdmin) {
      throw new Error('Admin not found');
    }

    // Check for duplicate username/email (excluding current admin)
    const duplicateAdmin = await prisma.user.findFirst({
      where: {
        id: { not: id },
        OR: [
          { email: validatedData.email },
          { username: validatedData.username }
        ]
      }
    });

    if (duplicateAdmin) {
      if (duplicateAdmin.email === validatedData.email) {
        throw new Error('Admin with this email already exists');
      }
      if (duplicateAdmin.username === validatedData.username) {
        throw new Error('Admin with this username already exists');
      }
    }

    const updatedAdmin = await prisma.user.update({
      where: { id },
      data: {
        name: validatedData.name,
        username: validatedData.username,
        email: validatedData.email,
        phone: validatedData.phone,
        currency: validatedData.currency,
        role: validatedData.role,
        isActive: validatedData.isActive
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        currency: true,
        role: true,
        isActive: true
      }
    });

    revalidatePath('/dashboard/admins');
    revalidatePath(`/dashboard/admins/${id}`);
    return { success: true, admin: updatedAdmin };
  } catch (error) {
    console.error('Update admin error:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update admin'
    };
  }
}

// Delete admin
export async function deleteAdminAction(id: string) {
  try {
    // Check if admin exists and is actually an admin
    const existingAdmin = await prisma.user.findUnique({
      where: {
        id,
        role: {
          in: [
            UserRole.ADMIN,
            UserRole.SUPER_ADMIN,
            UserRole.MARKETER,
            UserRole.ACCOUNTANT
          ]
        }
      }
    });

    if (!existingAdmin) {
      throw new Error('Admin not found');
    }

    // Prevent deletion of SUPER_ADMIN (optional safety check)
    if (existingAdmin.role === UserRole.SUPER_ADMIN) {
      throw new Error('Cannot delete Super Admin');
    }

    // Delete admin and related data in transaction
    await prisma.$transaction(async (tx) => {
      // Delete wallet first (due to foreign key constraint)
      await tx.wallet.deleteMany({
        where: { userId: id }
      });

      // Delete transactions
      await tx.transaction.deleteMany({
        where: { userId: id }
      });

      // Delete the admin
      await tx.user.delete({
        where: { id }
      });
    });

    revalidatePath('/dashboard/admins');
    return { success: true };
  } catch (error) {
    console.error('Delete admin error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete admin'
    };
  }
}

// Toggle admin status (activate/deactivate)
export async function toggleAdminStatus(id: string) {
  try {
    const admin = await prisma.user.findUnique({
      where: {
        id,
        role: {
          in: [
            UserRole.ADMIN,
            UserRole.SUPER_ADMIN,
            UserRole.MARKETER,
            UserRole.ACCOUNTANT
          ]
        }
      },
      select: { id: true, isActive: true, role: true }
    });

    if (!admin) {
      throw new Error('Admin not found');
    }

    // Prevent deactivation of SUPER_ADMIN (optional safety check)
    if (admin.role === UserRole.SUPER_ADMIN && admin.isActive) {
      throw new Error('Cannot deactivate Super Admin');
    }

    const updatedAdmin = await prisma.user.update({
      where: { id },
      data: { isActive: !admin.isActive },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        role: true,
        isActive: true
      }
    });

    revalidatePath('/dashboard/admins');
    return { success: true, admin: updatedAdmin };
  } catch (error) {
    console.error('Toggle admin status error:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to update admin status'
    };
  }
}
