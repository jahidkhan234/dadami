'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useTranslations } from 'next-intl';
import { Plus } from 'lucide-react';

interface EmptyStateProps {
  searchQuery: string;
}

export default function EmptyState({ searchQuery }: EmptyStateProps) {
  const t = useTranslations('BettingHomePage.menu.transactionHistory.empty');

  return (
    <Card className='border-gray-700/50 bg-[#1A2E27]'>
      <CardContent className='py-16 text-center'>
        <div className='mb-6 text-6xl opacity-50'>📋</div>
        <h3 className='mb-3 text-xl font-semibold text-white'>
          {searchQuery ? t('noTransactionsFound') : t('noTransactions')}
        </h3>
        <p className='mb-6 text-gray-400'>
          {searchQuery ? t('tryAdjusting') : t('noTransactionsDesc')}
        </p>
        {!searchQuery && (
          <Button
            onClick={() => (window.location.href = '/deposit')}
            className='bg-gradient-to-r from-[#6FFF8A] to-[#5CE07A] text-black hover:from-[#5CE07A] hover:to-[#4ADE80]'
          >
            <Plus className='mr-2 h-4 w-4' />
            {t('makeFirstDeposit')}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
