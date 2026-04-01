'use clint';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState } from 'react';

import { buttonVariants } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  items: {
    href: string;
    title: string;
    icon: any;
  }[];
}

export default function SidebarNav({
  className,
  items,
  ...props
}: SidebarNavProps) {
  const { push } = useRouter();
  const pathname = usePathname();

  const [val, setVal] = useState(pathname ?? '/profile');

  const handleSelect = (e: string) => {
    setVal(e);
    push(e);
  };

  return (
    <div>
      <div className='p-1 md:hidden'>
        <Select value={val} onValueChange={handleSelect}>
          <SelectTrigger className='h-12 sm:w-48'>
            <SelectValue placeholder='Theme' />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item.href} value={item.href}>
                <div className='flex gap-x-4 px-2 py-1'>
                  <span className='flex h-5 w-5 items-center justify-center'>
                    {React.createElement(item.icon, { className: 'h-4 w-4' })}
                  </span>
                  <span className='text-sm'>{item.title}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className='bg-background hidden w-full overflow-x-auto px-1 py-2 md:block'>
        <nav
          className={cn(
            'flex space-x-2 lg:flex-col lg:space-y-1 lg:space-x-0',
            className
          )}
          {...props}
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                pathname === item.href
                  ? 'bg-muted hover:bg-muted'
                  : 'hover:bg-transparent hover:underline',
                'justify-start'
              )}
            >
              <span className='flex h-5 w-5 items-center justify-center'>
                {React.createElement(item.icon, { className: 'h-4 w-4' })}
              </span>
              {item.title}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
