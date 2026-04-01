'use client';

import { ArrowLeft, Home } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useEffect, useState } from 'react';
import { Button } from './ui/button';

export const BackButton = () => {
  const router = useRouter();
  return (
    <Button
      variant='ghost'
      size='icon'
      onClick={() => router.back()}
      className='h-10 w-10 rounded-full bg-gray-700/50 text-white transition-colors hover:bg-[#021b10] hover:text-green-500'
    >
      <ArrowLeft className='h-5 w-5' />
    </Button>
  );
};

export const RedirectToHomeButton = ({
  time = 5 as number,
  text = 'Home' as string
}) => {
  const router = useRouter();
  const [countdown, setCountdown] = useState(time);
  const [isRedirecting, setIsRedirecting] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          router.replace('/');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

  const handleClick = () => {
    router.replace('/');
  };

  return (
    <Button
      variant='ghost'
      size='icon'
      onClick={handleClick}
      className='relative h-10 w-10 rounded-full bg-gray-700/50 text-white transition-colors hover:bg-gray-700'
    >
      {text === 'Home' ? (
        <Home className='h-5 w-5' />
      ) : (
        <ArrowLeft className='h-5 w-5' />
      )}
      <span className='absolute -top-8 left-1/2 -translate-x-1/2 transform rounded bg-black/80 px-2 py-1 text-xs whitespace-nowrap text-white'>
        {countdown}s
      </span>
    </Button>
  );
};
