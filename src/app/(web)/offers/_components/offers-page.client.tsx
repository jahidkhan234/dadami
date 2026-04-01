'use client';

import type { CasinoCarouselItemDto, OfferDto } from '@/lib/actions/ui.actions';
import {
  ArrowRight,
  BadgeCheck,
  Calendar,
  Clock,
  Gift,
  Star
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import OffersCarousel from './offers-carousel';

interface OffersPageClientProps {
  tNamespace: string;
  offers: OfferDto[];
  carouselItems: CasinoCarouselItemDto[];
}

export default function OffersPageClient({
  tNamespace,
  offers,
  carouselItems
}: OffersPageClientProps) {
  const t = useTranslations(tNamespace);

  const featuredCarousel = carouselItems.map((item) => ({
    id: item.id,
    title: item.title ?? '',
    description: item.subtitle ?? '',
    image: item.imageUrl || undefined
  }));

  const publishedOffers = offers;

  return (
    <div className='relative min-h-screen overflow-hidden bg-[#01100b] pb-20 text-white'>
      {/* Background gradient effects */}
      <div className='absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
      <div className='absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />

      <div className='relative z-10'>
        {/* Featured Carousel */}
        <div className=''>
          <OffersCarousel offers={featuredCarousel} />
        </div>

        {/* Stats Overview */}
        <div className='mb-6 px-4'>
          <div className='grid grid-cols-3 gap-3'>
            <div className='rounded-xl border border-emerald-400/20 bg-linear-to-br from-emerald-500/10 to-cyan-500/10 p-4 text-center backdrop-blur-lg'>
              <div className='mb-1 text-2xl font-bold text-white'>
                {publishedOffers.length}
              </div>
              <div className='text-xs text-emerald-300/80'>
                {t('offers.stats.activeOffers')}
              </div>
            </div>
            <div className='rounded-xl border border-amber-400/20 bg-linear-to-br from-amber-500/10 to-orange-500/10 p-4 text-center backdrop-blur-lg'>
              <div className='mb-1 text-2xl font-bold text-white'>
                {publishedOffers.filter((o) => o.isFeatured).length}
              </div>
              <div className='text-xs text-amber-300/80'>
                {t('offers.stats.categories')}
              </div>
            </div>
            <div className='rounded-xl border border-purple-400/20 bg-linear-to-br from-purple-500/10 to-pink-500/10 p-4 text-center backdrop-blur-lg'>
              <div className='mb-1 text-2xl font-bold text-white'>24/7</div>
              <div className='text-xs text-purple-300/80'>
                {t('offers.stats.available')}
              </div>
            </div>
          </div>
        </div>

        {/* Offers Feed */}
        <div className='space-y-4 px-4'>
          {publishedOffers.map((offer) => (
            <article
              key={offer.id}
              className='group relative overflow-hidden rounded-sm border border-white/10'
            >
              {/* Image (Facebook-style cover) */}
              <div className=''>
                {offer.imageUrl ? (
                  <div className='h-full w-full'>
                    <Image
                      src={offer.imageUrl}
                      alt={offer.title}
                      width={1000}
                      height={1000}
                      className='object-contain'
                    />
                  </div>
                ) : (
                  <div className='flex h-32 w-full items-center justify-center bg-white/5'>
                    <Gift className='h-8 w-8 text-white/30' />
                  </div>
                )}
              </div>

              {/* Content under image (like Facebook post) */}
              <div className='space-y-2 px-4 pt-3 pb-3'>
                <div className='flex items-start justify-between gap-2'>
                  <div className='min-w-0 flex-1'>
                    <h3 className='line-clamp-2 text-lg font-semibold text-white'>
                      {offer.title}
                    </h3>
                    {offer.subtitle && (
                      <p className='mt-1 line-clamp-2 text-xs font-medium text-emerald-200/90'>
                        {offer.subtitle}
                      </p>
                    )}
                  </div>
                  {offer.highlight && (
                    <div className='flex items-center gap-1'>
                      <div className='ml-2 flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200'>
                        <Star className='h-3 w-3' />
                        {t('offers.offer.highlight')}
                      </div>
                      {/* Top-right badge on image */}
                      {offer.badge && (
                        <div className='rounded-full bg-linear-to-r from-amber-500 to-orange-500 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase shadow-md'>
                          {offer.badge}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {offer.description && (
                  <p className='mt-1 line-clamp-3 text-sm leading-relaxed text-white/80'>
                    {offer.description}
                  </p>
                )}

                <div className='flex items-center justify-between'>
                  <div className='mt-1 flex items-center gap-3 text-[11px] text-white/50'>
                    <div className='flex items-center gap-1'>
                      <Calendar className='h-3 w-3' />
                      <span>
                        {new Date(offer.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className='flex items-center gap-1'>
                      <Clock className='h-3 w-3' />
                      <span>{t('offers.offer.ongoing')}</span>
                    </div>
                  </div>

                  {/* Small CTA button row */}
                  {offer.ctaLabel && offer.ctaUrl && (
                    <div className='mt-2 flex justify-end'>
                      <a
                        href={offer.ctaUrl}
                        className='inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-100 transition-colors duration-200 hover:border-emerald-300 hover:bg-emerald-500/20'
                      >
                        <span>{offer.ctaLabel}</span>
                        <ArrowRight className='h-3 w-3' />
                      </a>
                    </div>
                  )}
                </div>
                {/* Terms
                <div className='pt-1 text-center'>
                  <p className='text-[10px] text-white/35'>
                    {t('offers.offer.termsApply')}
                  </p>
                </div> */}
              </div>
            </article>
          ))}
        </div>

        {/* No Offers State */}
        {publishedOffers.length === 0 && (
          <div className='px-4 py-12 text-center'>
            <div className='mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-xl border border-white/10 bg-linear-to-br from-gray-700/40 to-gray-800/40 backdrop-blur'>
              <Gift className='h-10 w-10 text-gray-400' />
            </div>
            <h3 className='mb-2 text-lg font-semibold text-white'>
              {t('offers.noOffers.title')}
            </h3>
            <p className='text-sm text-emerald-200/60'>
              {t('offers.noOffers.description')}
            </p>
          </div>
        )}

        {/* Bottom Info */}
        <div className='mt-8 px-4 pb-6'>
          <div className='rounded-xl border border-amber-400/30 bg-linear-to-r from-amber-500/10 to-orange-500/10 p-4 backdrop-blur-lg'>
            <div className='flex items-start gap-3'>
              <BadgeCheck className='mt-0.5 h-5 w-5 shrink-0 text-amber-400' />
              <div>
                <h4 className='mb-2 text-sm font-semibold text-amber-300'>
                  {t('offers.importantNotice.title')}
                </h4>
                <ul className='space-y-1 text-xs text-amber-200/80'>
                  <li>• {t('offers.importantNotice.point1')}</li>
                  <li>• {t('offers.importantNotice.point2')}</li>
                  <li>• {t('offers.importantNotice.point3')}</li>
                  <li>• {t('offers.importantNotice.point4')}</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
