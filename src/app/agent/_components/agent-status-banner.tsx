// src/components/agent-status-banner.tsx
'use client';
import { IconAlertCircle } from '@tabler/icons-react';

export function AgentStatusBanner({ isActive }: { isActive: boolean }) {
  if (isActive) return null;

  return (
    <div className='mb-4 border-l-4 border-red-400 bg-red-50 p-4'>
      <div className='flex'>
        <div className='flex-shrink-0'>
          <IconAlertCircle className='h-5 w-5 text-red-400' />
        </div>
        <div className='ml-3'>
          <p className='text-sm text-red-700'>
            <strong>Account Deactivated:</strong> Your agent account is
            currently deactivated. Contact admin for reactivation.
          </p>
        </div>
      </div>
    </div>
  );
}
