'use client';
import { authCheck } from '@/lib/actions/auth.action';
import { signOut } from 'next-auth/react';
import { useTheme } from 'next-themes';
import React, { useEffect } from 'react';
import { ActiveThemeProvider } from '../active-theme';

export default function Providers({
  activeThemeValue,
  children
}: {
  activeThemeValue: string;
  children: React.ReactNode;
}) {
  // we need the resolvedTheme value to set the baseTheme for clerk based on the dark or light theme
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    (async () => {
      const result = await authCheck();
      if (result.error === 'Unauthorized') {
        await signOut({ redirect: true, redirectTo: '/' });
      }
    })();
  }, []);

  return (
    <>
      <ActiveThemeProvider initialTheme={activeThemeValue}>
        {/* <ClerkProvider
          appearance={{
            baseTheme: resolvedTheme === 'dark' ? dark : undefined
          }}
        > */}
        {children}
        {/* </ClerkProvider> */}
      </ActiveThemeProvider>
    </>
  );
}
