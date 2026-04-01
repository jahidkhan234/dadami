'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

type FeaturedCarouselItems = {
  id: string;
  title: string;
  description: string;
  image: string | undefined;
};

export default function OffersCarousel({
  offers
}: {
  offers: FeaturedCarouselItems[];
}) {
  const t = useTranslations('BettingHomePage');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (!offers.length) return;
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % offers.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, offers.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsAutoPlaying(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;

    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe && currentIndex < offers.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
    if (isRightSwipe && currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }

    setTimeout(() => setIsAutoPlaying(true), 3000);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 3000);
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % offers.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 3000);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + offers.length) % offers.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 3000);
  };

  if (!offers.length) return null;

  return (
    <div className='relative mb-6 overflow-hidden'>
      <div
        ref={carouselRef}
        className='relative h-[200px] w-full transition-transform duration-500 ease-in-out'
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className='flex h-full transition-transform duration-500 ease-in-out'
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {offers.map((offer, index) => (
            <div
              key={offer.id}
              className='relative h-full w-full shrink-0 overflow-hidden rounded-xl'
            >
              {offer.image ? (
                <Image
                  src={offer.image}
                  alt={offer.title}
                  fill
                  className='object-cover'
                  priority={index === 0}
                />
              ) : (
                <div className={`h-full w-full bg-linear-to-br`} />
              )}

              <div className='relative z-10 flex h-full flex-col justify-between p-5'>
                <div>
                  {offer.title && (
                    <h3 className='mb-1 text-xl font-bold text-white'>
                      {offer.title}
                    </h3>
                  )}
                  {offer.description && (
                    <p className='text-sm text-white/90'>{offer.description}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Buttons */}
      {offers.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className='absolute top-1/2 left-2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70 active:scale-95'
            aria-label={t('offers.carousel.previousSlide')}
          >
            <ChevronLeft className='h-5 w-5' />
          </button>
          <button
            onClick={nextSlide}
            className='absolute top-1/2 right-2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition hover:bg-black/70 active:scale-95'
            aria-label={t('offers.carousel.nextSlide')}
          >
            <ChevronRight className='h-5 w-5' />
          </button>

          {/* Dots Indicator */}
          <div className='absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2'>
            {offers.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'w-6 bg-white'
                    : 'w-2 bg-white/50 hover:bg-white/75'
                }`}
                aria-label={t('offers.carousel.goToSlide', {
                  index: index + 1
                })}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
