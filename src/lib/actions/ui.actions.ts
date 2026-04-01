'use server';

import {
  CarouselButtonType,
  CarouselPlacement,
  OfferStatus,
  type CasinoCarouselItem,
  type Offer
} from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { prisma } from '../db';

// -----------------------
// Types (Prisma-based DTOs)
// -----------------------

export type OfferInput = {
  title: string;
  subtitle?: string | null;
  description?: string | null;
  status?: OfferStatus | null;
  badge?: string | null;
  ctaLabel?: string | null;
  ctaUrl?: string | null;
  imageUrl?: string | null;
  highlight?: boolean | null;
  isFeatured?: boolean | null;
  sortOrder?: number | null;
};

export type OfferDto = Omit<Offer, 'createdAt' | 'updatedAt'> & {
  createdAt: string;
  updatedAt: string;
};

export async function listOffersAdmin(): Promise<{
  items: OfferDto[];
  total: number;
}> {
  const [items, total] = await Promise.all([
    prisma.offer.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }]
    }),
    prisma.offer.count()
  ]);

  return {
    items: items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString()
    })),
    total
  };
}

export async function getPublicOffers(): Promise<OfferDto[]> {
  const items = await prisma.offer.findMany({
    where: { status: OfferStatus.PUBLISHED },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }]
  });

  return items.map((item) => ({
    ...item,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString()
  }));
}

export async function createOfferAction(input: OfferInput) {
  try {
    const sortOrder =
      typeof input.sortOrder === 'number'
        ? input.sortOrder
        : Number(input.sortOrder ?? 0);

    const offer = await prisma.offer.create({
      data: {
        title: input.title,
        subtitle: input.subtitle ?? undefined,
        description: input.description ?? undefined,
        status: input.status ?? OfferStatus.DRAFT,
        badge: input.badge ?? undefined,
        ctaLabel: input.ctaLabel ?? undefined,
        ctaUrl: input.ctaUrl ?? undefined,
        imageUrl: input.imageUrl ?? undefined,
        highlight: input.highlight ?? false,
        isFeatured: input.isFeatured ?? false,
        sortOrder
      }
    });

    revalidatePath('/offers');
    revalidatePath('/dashboard/ui/offers');

    return { success: true, offer };
  } catch (error) {
    console.error('createOfferAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create offer'
    };
  }
}

export async function updateOfferAction(id: string, input: OfferInput) {
  try {
    const existing = await prisma.offer.findUnique({
      where: { id }
    });

    if (!existing) {
      return { success: false, error: 'Offer not found' };
    }

    const sortOrder =
      typeof input.sortOrder === 'number'
        ? input.sortOrder
        : Number(input.sortOrder ?? existing.sortOrder ?? 0);

    const offer = await prisma.offer.update({
      where: { id },
      data: {
        title: input.title ?? existing.title,
        subtitle: input.subtitle ?? undefined,
        description: input.description ?? undefined,
        status: input.status ?? existing.status,
        badge: input.badge ?? undefined,
        ctaLabel: input.ctaLabel ?? undefined,
        ctaUrl: input.ctaUrl ?? undefined,
        imageUrl: input.imageUrl ?? undefined,
        highlight:
          typeof input.highlight === 'boolean'
            ? input.highlight
            : existing.highlight,
        isFeatured:
          typeof input.isFeatured === 'boolean'
            ? input.isFeatured
            : existing.isFeatured,
        sortOrder
      }
    });

    revalidatePath('/offers');
    revalidatePath('/dashboard/ui/offers');

    return { success: true, offer };
  } catch (error) {
    console.error('updateOfferAction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update offer'
    };
  }
}

export async function deleteOffer(id: string) {
  try {
    const existing = await prisma.offer.findUnique({
      where: { id }
    });

    if (!existing) {
      return { success: false, error: 'Offer not found' };
    }

    await prisma.offer.delete({
      where: { id }
    });

    revalidatePath('/offers');
    revalidatePath('/dashboard/ui/offers');

    return { success: true };
  } catch (error) {
    console.error('deleteOffer error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to delete offer'
    };
  }
}

export async function deleteOfferAction(id: string) {
  return deleteOffer(id);
}

// -----------------------
// Carousel (casino / offers / home)
// -----------------------

export type CarouselItemInput = {
  title?: string | null;
  subtitle?: string | null;
  buttonLabel?: string | null;
  buttonTarget?: string | null;
  imageUrl: string;
  buttonType?: CarouselButtonType | null;
  isActive?: boolean | null;
  sortOrder?: number | null;
  placement?: CarouselPlacement | null;
};

export type CasinoCarouselItemDto = Omit<
  CasinoCarouselItem,
  'createdAt' | 'updatedAt'
> & {
  createdAt: string;
  updatedAt: string;
};

export async function getCasinoCarouselItemsPublic(
  placement: CarouselPlacement = CarouselPlacement.CASINO
): Promise<CasinoCarouselItemDto[]> {
  const items = await prisma.casinoCarouselItem.findMany({
    where: { isActive: true, placement },
    orderBy: { sortOrder: 'asc' }
  });

  return items.map((item) => ({
    ...item,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString()
  }));
}

export async function listCasinoCarouselItemsAdmin(): Promise<{
  items: CasinoCarouselItemDto[];
  total: number;
}> {
  const [items, total] = await Promise.all([
    prisma.casinoCarouselItem.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }]
    }),
    prisma.casinoCarouselItem.count()
  ]);

  return {
    items: items.map((item) => ({
      ...item,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString()
    })),
    total
  };
}

export async function createCasinoCarouselItemAction(input: CarouselItemInput) {
  try {
    const effectiveType = input.buttonType ?? CarouselButtonType.LINK;
    const effectivePlacement = input.placement ?? CarouselPlacement.CASINO;
    const sortOrder =
      typeof input.sortOrder === 'number'
        ? input.sortOrder
        : Number(input.sortOrder ?? 0);

    const item = await prisma.casinoCarouselItem.create({
      data: {
        title: input.title ?? undefined,
        subtitle: input.subtitle ?? undefined,
        buttonLabel: input.buttonLabel ?? undefined,
        buttonTarget: input.buttonTarget ?? undefined,
        imageUrl: input.imageUrl,
        buttonType: effectiveType,
        isActive: input.isActive ?? true,
        sortOrder,
        placement: effectivePlacement
      }
    });

    revalidatePath('/casino');
    revalidatePath('/dashboard/ui/casino-carousel');
    revalidatePath('/dashboard/ui/offers-carousel');

    return { success: true, item };
  } catch (error) {
    console.error('createCasinoCarouselItemAction error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to create carousel item'
    };
  }
}

export async function updateCasinoCarouselItemAction(
  id: string,
  input: CarouselItemInput
) {
  try {
    const existing = await prisma.casinoCarouselItem.findUnique({
      where: { id }
    });

    if (!existing) {
      return { success: false, error: 'Carousel item not found' };
    }

    const effectiveType =
      input.buttonType ?? existing.buttonType ?? CarouselButtonType.LINK;
    const effectivePlacement =
      input.placement ?? existing.placement ?? CarouselPlacement.CASINO;
    const sortOrder =
      typeof input.sortOrder === 'number'
        ? input.sortOrder
        : Number(input.sortOrder ?? existing.sortOrder ?? 0);

    const item = await prisma.casinoCarouselItem.update({
      where: { id },
      data: {
        title: input.title ?? undefined,
        subtitle: input.subtitle ?? undefined,
        imageUrl: input.imageUrl ?? existing.imageUrl,
        buttonLabel: input.buttonLabel ?? undefined,
        buttonType: effectiveType,
        buttonTarget: input.buttonTarget ?? undefined,
        isActive:
          typeof input.isActive === 'boolean'
            ? input.isActive
            : existing.isActive,
        sortOrder,
        placement: effectivePlacement
      }
    });

    revalidatePath('/casino');
    revalidatePath('/dashboard/ui/casino-carousel');
    revalidatePath('/dashboard/ui/offers-carousel');

    return { success: true, item };
  } catch (error) {
    console.error('updateCasinoCarouselItemAction error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to update carousel item'
    };
  }
}

export async function deleteCasinoCarouselItem(id: string) {
  try {
    const existing = await prisma.casinoCarouselItem.findUnique({
      where: { id }
    });

    if (!existing) {
      return { success: false, error: 'Carousel item not found' };
    }

    await prisma.casinoCarouselItem.delete({
      where: { id }
    });

    revalidatePath('/casino');
    revalidatePath('/dashboard/ui/casino-carousel');
    revalidatePath('/dashboard/ui/offers-carousel');

    return { success: true };
  } catch (error) {
    console.error('deleteCasinoCarouselItem error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to delete carousel item'
    };
  }
}

export async function deleteCasinoCarouselItemAction(id: string) {
  return deleteCasinoCarouselItem(id);
}

export async function toggleCasinoCarouselItemActive(id: string) {
  try {
    const existing = await prisma.casinoCarouselItem.findUnique({
      where: { id }
    });

    if (!existing) {
      return { success: false, error: 'Carousel item not found' };
    }

    const item = await prisma.casinoCarouselItem.update({
      where: { id },
      data: { isActive: !existing.isActive }
    });

    revalidatePath('/casino');
    revalidatePath('/dashboard/ui/casino-carousel');

    return { success: true, item };
  } catch (error) {
    console.error('toggleCasinoCarouselItemActive error:', error);
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : 'Failed to toggle carousel item'
    };
  }
}
