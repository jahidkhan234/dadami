import { Sparkles } from 'lucide-react';

export default function Loading() {
  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-[#101D18]'>
      <div className='mb-2 flex animate-pulse items-center gap-2'>
        <Sparkles className='h-8 w-8 animate-bounce text-[#6FFF8A]' />
        <span className='text-2xl font-semibold tracking-tight text-white'>
          Loading...
        </span>
      </div>
      <div className='mt-2 flex flex-row gap-1' aria-hidden>
        <span
          className='block h-2 w-2 animate-bounce rounded-full bg-[#6FFF8A]'
          style={{ animationDelay: '0s' }}
        ></span>
        <span
          className='block h-2 w-2 animate-bounce rounded-full bg-[#72e0a2]'
          style={{ animationDelay: '0.15s' }}
        ></span>
        <span
          className='block h-2 w-2 animate-bounce rounded-full bg-[#8fd9bc]'
          style={{ animationDelay: '0.3s' }}
        ></span>
      </div>
      <p className='mt-4 text-sm text-gray-300'>
        Getting things ready for you...
      </p>
    </div>
  );
}
