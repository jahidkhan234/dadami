import { Bell } from 'lucide-react';
import Header from '../_components/header';

const NotificationsPage = async () => {
  return (
    <section className='min-h-screen text-white'>
      <Header showNavigation={false} />
      <div className='relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center overflow-hidden bg-[#01100b] px-4'>
        {/* Background gradient effects */}
        <div className='absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
        <div className='absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />

        {/* Main content */}
        <div className='relative z-10 flex flex-col items-center justify-center space-y-6 text-center'>
          {/* Icon container with animation */}
          <div className='relative'>
            <div className='absolute inset-0 animate-ping rounded-full bg-emerald-500/20' />
            <div className='relative flex h-24 w-24 items-center justify-center rounded-full border border-emerald-400/30 bg-linear-to-br from-emerald-500/20 to-cyan-500/20 shadow-lg backdrop-blur-lg'>
              <Bell className='h-12 w-12 text-emerald-300' />
            </div>
          </div>

          {/* Title */}
          <div className='space-y-2'>
            <h1 className='bg-linear-to-r from-white via-emerald-200 to-emerald-300 bg-clip-text text-4xl font-bold text-transparent md:text-5xl'>
              Coming Soon
            </h1>
            <p className='text-lg text-emerald-200/80 md:text-xl'>
              Notifications are under maintenance
            </p>
          </div>

          {/* Description */}
          <p className='max-w-md text-sm text-gray-300 md:text-base'>
            We're working hard to bring you an amazing notifications experience.
            Stay tuned for updates!
          </p>

          {/* Decorative dots */}
          <div className='mt-8 flex flex-row gap-2' aria-hidden>
            <span
              className='block h-2 w-2 animate-bounce rounded-full bg-emerald-400'
              style={{ animationDelay: '0s' }}
            />
            <span
              className='block h-2 w-2 animate-bounce rounded-full bg-emerald-300'
              style={{ animationDelay: '0.2s' }}
            />
            <span
              className='block h-2 w-2 animate-bounce rounded-full bg-emerald-200'
              style={{ animationDelay: '0.4s' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default NotificationsPage;
