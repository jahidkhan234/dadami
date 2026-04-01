'use client';

import type React from 'react';

import { Button } from '@/components/ui/button';
import type { CarouselButtonType } from '@prisma/client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

export interface CarouselItem {
  id: string;
  title?: string | null;
  subtitle?: string | null;
  image?: string | null;
  buttonText?: string | null;
  gradient?: string | null;
  buttonType: CarouselButtonType;
  buttonTarget?: string | null;
}

interface MobileCarouselProps {
  items: CarouselItem[];
}

export default function MobileCarousel({ items }: MobileCarouselProps) {
  const t = useTranslations('BettingHomePage');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const touchStartX = useRef<number>(0);
  const touchEndX = useRef<number>(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Auto-play functionality
  useEffect(() => {
    if (!items.length) return;
    if (!isAutoPlaying) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [isAutoPlaying, items.length]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
    setIsAutoPlaying(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;

    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      nextSlide();
    } else if (isRightSwipe) {
      prevSlide();
    }

    // Resume auto-play after 3 seconds
    setTimeout(() => setIsAutoPlaying(true), 3000);
  };

  const nextSlide = () => {
    if (!items.length) return;
    setCurrentIndex((prev) => (prev + 1) % items.length);
  };

  const prevSlide = () => {
    if (!items.length) return;
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  const goToSlide = (index: number) => {
    if (!items.length) return;
    setCurrentIndex(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 3000);
  };

  const handleButtonClick = (item: CarouselItem) => {
    if (item.buttonType === 'BONUS') {
      router.push('/menu/bonuses');
      return;
    }
    if (item.buttonType === 'PLAY_GAME') {
      if (item.buttonTarget) {
        router.push(`/casino?game=${encodeURIComponent(item.buttonTarget)}`);
      } else {
        router.push('/casino');
      }
      return;
    }
    if (item.buttonType === 'LINK') {
      if (item.buttonTarget) {
        router.push(item.buttonTarget);
      } else {
        router.push('/casino');
      }
      return;
    }
  };

  return (
    <section className='container mx-auto'>
      <div className='relative h-[160px] overflow-hidden rounded-none'>
        {!items.length ? (
          <div className='flex h-full items-center justify-center bg-linear-to-r from-[#1A2E27] to-[#114337] px-6 text-xs text-gray-300'>
            {t('casinoPage.noPromotionsAvailable')}
          </div>
        ) : (
          <div
            ref={carouselRef}
            className='flex h-full transition-transform duration-500 ease-out'
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {items.map((item) => (
              <div
                key={item.id}
                className='relative flex h-full min-w-full items-center justify-between overflow-hidden bg-linear-to-r px-6'
              >
                {/* Background gradient overlay */}
                {/* <div
                  className={`absolute inset-0 bg-linear-to-r ${item.gradient}`}
                /> */}

                {/* Background image */}
                <div className='absolute top-0 right-0 h-full w-full opacity-90'>
                  <Image
                    src={item.image || '/images/slide-image/slide-1.jpg'}
                    alt={item.title || 'Promotion'}
                    fill
                    className='h-full w-full object-cover'
                  />
                </div>

                {/* Content */}
                <div className='relative z-10 max-w-[60%] flex-1'>
                  {item.title && (
                    <h3 className='mb-1 text-base leading-tight font-bold text-white'>
                      {item.title || t('casinoPage.specialPromotion')}
                    </h3>
                  )}
                  {item.subtitle && (
                    <p className='mb-4 text-xs leading-tight text-gray-300'>
                      {item.subtitle || ''}
                    </p>
                  )}
                  {item.buttonText && (
                    <Button
                      size='sm'
                      onClick={() => handleButtonClick(item)}
                      className='rounded-full bg-yellow-400 px-4 py-2 text-xs font-semibold text-black hover:bg-yellow-400'
                    >
                      {item.buttonText || t('casinoPage.viewDetails')}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Navigation arrows - hidden on mobile, visible on larger screens */}
        <button
          onClick={prevSlide}
          className='absolute top-1/2 left-2 hidden -translate-y-1/2 rounded-full bg-black/30 p-1 text-white transition-colors hover:bg-black/50 sm:block'
          aria-label={t('casinoPage.previousSlide')}
        >
          <ChevronLeft size={20} />
        </button>

        <button
          onClick={nextSlide}
          className='absolute top-1/2 right-2 hidden -translate-y-1/2 rounded-full bg-black/30 p-1 text-white transition-colors hover:bg-black/50 sm:block'
          aria-label={t('casinoPage.nextSlide')}
        >
          <ChevronRight size={20} />
        </button>
        {/* Dots indicator */}
        {!!items.length && (
          <div className='absolute right-5 bottom-3 flex space-x-2'>
            {items.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-2 w-2 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? 'w-6 bg-yellow-500'
                    : 'bg-white/40 hover:bg-white/60'
                }`}
                aria-label={t('casinoPage.goToSlide', { number: index + 1 })}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
