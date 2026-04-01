'use server';

import { Currency } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '../db';

// Schema for payment ID creation
const PaymentIDSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  network: z.string().optional(),
  walletAddress: z.string().min(1, 'Wallet address is required'),
  qrCode: z.string().url('Invalid QR code URL').optional().or(z.literal('')),
  currency: z.nativeEnum(Currency).default(Currency.USDT),
  benefits: z.array(z.string()).default([]),
  instructions: z.array(z.string()).default([]),
  isActive: z.boolean().default(false)
});

// Schema for payment ID update
const PaymentIDUpdateSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  description: z.string().optional(),
  network: z.string().optional(),
  walletAddress: z.string().min(1, 'Wallet address is required').optional(),
  qrCode: z.string().url('Invalid QR code URL').optional().or(z.literal('')),
  currency: z.nativeEnum(Currency).optional(),
  benefits: z.array(z.string()).optional(),
  instructions: z.array(z.string()).optional(),
  isActive: z.boolean().optional()
});

// Get all payment IDs
export async function getPaymentIDs() {
  try {
    const paymentIds = await prisma.paymentID.findMany({
      orderBy: [{ isActive: 'desc' }, { createdAt: 'desc' }]
    });

    return { success: true, data: paymentIds };
  } catch (error) {
    console.error('Error fetching payment IDs:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch payment IDs'
    };
  }
}

// Get single payment ID by ID
export async function getPaymentIDById(id: string) {
  try {
    const paymentID = await prisma.paymentID.findUnique({
      where: { id }
    });

    if (!paymentID) {
      return { success: false, error: 'Payment ID not found' };
    }

    return { success: true, data: paymentID };
  } catch (error) {
    console.error('Error fetching payment ID:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to fetch payment ID'
    };
  }
}

// Create payment ID
export async function createPaymentID(data: z.infer<typeof PaymentIDSchema>) {
  try {
    const validatedData = PaymentIDSchema.parse(data);

    // If this payment ID is being set as active, deactivate all others
    if (validatedData.isActive) {
      await prisma.paymentID.updateMany({
        where: { isActive: true },
        data: { isActive: false }
      });
    }

    const paymentID = await prisma.paymentID.create({
      data: {
        ...validatedData,
        qrCode: validatedData.qrCode || null,
        description: validatedData.description || null,
        network: validatedData.network || null
      }
    });

    revalidatePath('/dashboard/settings/financial');
    return { success: true, data: paymentID };
  } catch (error) {
    console.error('Error creating payment ID:', error);

    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors[0].message
      };
    }

    // Handle unique constraint violation
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return {
        success: false,
        error: 'Wallet address already exists'
      };
    }

    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to create payment ID'
    };
  }
}

// Update payment ID
export async function updatePaymentID(
  id: string,
  data: Partial<z.infer<typeof PaymentIDUpdateSchema>>
) {
  try {
    // Check if payment ID exists
    const existing = await prisma.paymentID.findUnique({
      where: { id }
    });

    if (!existing) {
      return { success: false, error: 'Payment ID not found' };
    }

    // Validate the update data
    const validatedData = PaymentIDUpdateSchema.partial().parse(data);

    // If this payment ID is being set as active, deactivate all others
    if (validatedData.isActive === true) {
      await prisma.paymentID.updateMany({
        where: {
          isActive: true,
          id: { not: id }
        },
        data: { isActive: false }
      });
    }

    const updateData: any = { ...validatedData };
    if (updateData.qrCode === '') {
      updateData.qrCode = null;
    }
    if (updateData.description === '') {
      updateData.description = null;
    }
    if (updateData.network === '') {
      updateData.network = null;
    }

    const paymentID = await prisma.paymentID.update({
      where: { id },
      data: updateData
    });

    revalidatePath('/dashboard/settings/financial');
    return { success: true, data: paymentID };
  } catch (error) {
    console.error('Error updating payment ID:', error);

    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors[0].message
      };
    }

    // Handle unique constraint violation
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return {
        success: false,
        error: 'Wallet address already exists'
      };
    }

    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to update payment ID'
    };
  }
}

// Delete payment ID
export async function deletePaymentID(id: string) {
  try {
    // Check if payment ID exists
    const existing = await prisma.paymentID.findUnique({
      where: { id }
    });

    if (!existing) {
      return { success: false, error: 'Payment ID not found' };
    }

    await prisma.paymentID.delete({
      where: { id }
    });

    revalidatePath('/dashboard/settings/financial');
    return { success: true, message: 'Payment ID deleted successfully' };
  } catch (error) {
    console.error('Error deleting payment ID:', error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : 'Failed to delete payment ID'
    };
  }
}

// Toggle active status (only one can be active at a time)
export async function togglePaymentIDActive(id: string) {
  try {
    // Check if payment ID exists
    const existing = await prisma.paymentID.findUnique({
      where: { id }
    });

    if (!existing) {
      return { success: false, error: 'Payment ID not found' };
    }

    // If activating this one, deactivate all others first
    if (!existing.isActive) {
      await prisma.paymentID.updateMany({
        where: {
          isActive: true,
          id: { not: id }
        },
        data: { isActive: false }
      });
    }

    // Toggle the current payment ID
    const paymentID = await prisma.paymentID.update({
      where: { id },
      data: { isActive: !existing.isActive }
    });

    revalidatePath('/dashboard/settings/financial');
    return { success: true, data: paymentID };
  } catch (error) {
    console.error('Error toggling payment ID active status:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to toggle active status'
    };
  }
}
