'use client';

import { ModeToggle } from '@/components/layout/ThemeToggle/theme-toggle';
import { ThemeSelector } from '@/components/theme-selector';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { IconPalette, IconSun } from '@tabler/icons-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export default function DashboardAppearancePage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className='space-y-6 pb-4'>Loading...</div>;
  }

  return (
    <div className='space-y-6 pb-4'>
      {/* Theme Mode */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconSun className='size-5' />
            Theme Mode
          </CardTitle>
          <CardDescription>
            Choose your preferred theme mode for the dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='flex items-center justify-between'>
            <div>
              <Label className='text-sm font-medium'>Current Mode</Label>
              <p className='text-muted-foreground text-sm'>
                {theme === 'system'
                  ? 'System'
                  : theme === 'dark'
                    ? 'Dark'
                    : 'Light'}
              </p>
            </div>
            <ModeToggle />
          </div>

          <Separator />

          <div className='space-y-3'>
            <Label className='text-sm font-medium'>Theme Options</Label>
            <div className='grid grid-cols-3 gap-3'>
              <button
                onClick={() => setTheme('light')}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  theme === 'light'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className='text-sm font-medium'>Light</div>
                <div className='text-muted-foreground text-xs'>
                  Always light mode
                </div>
              </button>

              <button
                onClick={() => setTheme('dark')}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  theme === 'dark'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className='text-sm font-medium'>Dark</div>
                <div className='text-muted-foreground text-xs'>
                  Always dark mode
                </div>
              </button>

              <button
                onClick={() => setTheme('system')}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  theme === 'system'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className='text-sm font-medium'>System</div>
                <div className='text-muted-foreground text-xs'>
                  Follow system setting
                </div>
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Color Theme */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconPalette className='size-5' />
            Color Theme
          </CardTitle>
          <CardDescription>
            Customize the color scheme and visual appearance.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <div>
              <Label className='text-sm font-medium'>Theme Colors</Label>
              <p className='text-muted-foreground mb-3 text-sm'>
                Choose from available color themes
              </p>
              <ThemeSelector />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
