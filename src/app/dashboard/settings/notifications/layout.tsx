'use client';

import SidebarNav from '@/components/layout/sidebar-nav';
import { settingsNavItems } from '@/constants/nav-item-settings';
import { Separator } from '@radix-ui/react-dropdown-menu';
import { ScrollArea } from '@radix-ui/react-scroll-area';

export default function SettingLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className='px-4'>
      <div className='space-y-0.5'>
        <h1 className='text-base font-bold tracking-tight md:text-xl'>
          Notifications Settings
        </h1>
        <p className='text-muted-foreground text-sm'>
          এখানে আপনি নোটিফিকেশন সম্পর্কিত পছন্দসমূহ কাস্টমাইজ করতে পারবেন।
        </p>
      </div>
      <Separator className='my-2' />
      <div className='flex flex-1 flex-col space-y-8 overflow-auto lg:flex-row lg:space-y-0 lg:space-x-12'>
        <aside className='sticky top-0 lg:w-1/5'>
          <SidebarNav items={settingsNavItems} />
        </aside>
        <ScrollArea className='h-[calc(100dvh-124px)] w-full'>
          <div className='h-full p-1'>{children}</div>
        </ScrollArea>
      </div>
    </div>
  );
}
