// src/components/deactivated-account-page.tsx
'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IconAlertCircle, IconMail, IconPhone } from '@tabler/icons-react';

export function DeactivatedAccountPage() {
  return (
    <div className='container mx-auto py-8'>
      <Card className='mx-auto max-w-2xl'>
        <CardHeader className='text-center'>
          <div className='mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100'>
            <IconAlertCircle className='h-6 w-6 text-red-600' />
          </div>
          <CardTitle className='text-2xl text-red-600'>
            Account Deactivated
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-6'>
          <p className='text-center text-gray-600'>
            Your agent account is currently deactivated. You cannot perform
            financial operations until your account is reactivated by an
            administrator.
          </p>

          <div className='rounded-lg bg-gray-50 p-4'>
            <h3 className='mb-2 font-semibold'>What you can do:</h3>
            <ul className='space-y-1 text-sm text-gray-600'>
              <li>• View your profile information</li>
              <li>• Check transaction history</li>
              <li>• Update account settings</li>
              <li>• View notifications</li>
            </ul>
          </div>

          <div className='rounded-lg bg-gray-50 p-4'>
            <h3 className='mb-2 font-semibold'>Contact Support:</h3>
            <div className='space-y-2 text-sm'>
              <div className='flex items-center gap-2'>
                <IconMail className='h-4 w-4' />
                <span>support@betheaven.com</span>
              </div>
              <div className='flex items-center gap-2'>
                <IconPhone className='h-4 w-4' />
                <span>+880 1234 567890</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
