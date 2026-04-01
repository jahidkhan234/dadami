'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { usePagination } from '@/hooks/use-pagination';
import { copyToClipboard } from '@/lib/copy';
import { Channel, TransactionStatus, TransactionType } from '@prisma/client';
import { format } from 'date-fns';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Copy,
  Eye,
  Filter,
  Loader2
} from 'lucide-react';
import { useState } from 'react';
import TransactionModal from './transaction-modal';

interface TransactionListProps {
  transactions: any[];
  loading: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  setPageSize: (size: number) => void;
}

const statusColors: Record<TransactionStatus, string> = {
  [TransactionStatus.PENDING]:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  [TransactionStatus.SUCCESS]:
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  [TransactionStatus.FAILED]:
    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  [TransactionStatus.CANCELLED]:
    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
  [TransactionStatus.REVERSED]:
    'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
};

const methodColors: Record<Channel, string> = {
  [Channel.BKASH]:
    'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200',
  [Channel.NAGAD]:
    'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  [Channel.ROCKET]:
    'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  [Channel.UPAY]:
    'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  [Channel.BINANCE]:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  [Channel.BANK]:
    'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
  [Channel.MANUAL]:
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  [Channel.SYSTEM]:
    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
  [Channel.OK_WALLET]:
    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
  [Channel.SURE_CASH]:
    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
  [Channel.CRYPTO]:
    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
};

export default function TransactionList({
  transactions,
  loading,
  currentPage,
  setCurrentPage,
  totalPages,
  totalItems,
  pageSize,
  setPageSize
}: TransactionListProps) {
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Pagination hook
  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage,
    totalPages,
    paginationItemsToDisplay: 5
  });

  const handleViewTransaction = (transaction: any) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT'
    })
      .format(amount)
      .replace('BDT', '৳');
  };

  const getAmountColor = (type: TransactionType) => {
    switch (type) {
      case TransactionType.DEPOSIT:
      case TransactionType.AGENT_FUND_TRANSFER:
        return 'text-red-600';
      case TransactionType.AGENT_TOP_UP:
        return 'text-blue-600';
      case TransactionType.AGENT_COMMISSION:
        return 'text-purple-600';
      case TransactionType.AGENT_PAYOUT:
      case TransactionType.WITHDRAWAL:
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  const getAmountPrefix = (type: TransactionType) => {
    switch (type) {
      case TransactionType.AGENT_FUND_TRANSFER:
      case TransactionType.DEPOSIT:
        return '-';
      case TransactionType.AGENT_TOP_UP:
      case TransactionType.AGENT_COMMISSION:
      case TransactionType.AGENT_PAYOUT:
      case TransactionType.WITHDRAWAL:
        return '+';
      default:
        return '±';
    }
  };

  return (
    <>
      <div className='space-y-3'>
        {loading ? (
          <Card className='border-border bg-card'>
            <CardContent className='flex flex-col items-center justify-center py-8'>
              <Loader2 className='text-muted-foreground h-12 w-12 animate-spin' />
              <h3 className='text-card-foreground mt-2 text-lg font-semibold'>
                Loading Transactions...
              </h3>
              <p className='text-muted-foreground text-center text-sm'>
                Please wait while we fetch your transactions
              </p>
            </CardContent>
          </Card>
        ) : transactions.length === 0 ? (
          <Card className='border-border bg-card'>
            <CardContent className='flex flex-col items-center justify-center py-8'>
              <Filter className='text-muted-foreground h-12 w-12' />
              <h3 className='text-card-foreground mt-2 text-lg font-semibold'>
                No Transactions Found
              </h3>
              <p className='text-muted-foreground text-center text-sm'>
                No transactions match your current filters
              </p>
            </CardContent>
          </Card>
        ) : (
          transactions.map((transaction) => (
            <TransactionCard
              key={transaction.id}
              transaction={transaction}
              onView={handleViewTransaction}
              formatAmount={formatAmount}
              getAmountColor={getAmountColor}
              getAmountPrefix={getAmountPrefix}
              statusColors={statusColors}
              methodColors={methodColors}
            />
          ))
        )}
      </div>

      {/* Mobile-Only Responsive Pagination */}
      {totalPages > 1 && (
        <div className='border-t pt-4'>
          <div className='flex items-center justify-between gap-2'>
            {/* Previous button */}
            <Button
              variant='ghost'
              size='icon'
              disabled={currentPage === 1 || loading}
              onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
              aria-label='Previous'
              className='rounded-full'
            >
              <ChevronLeftIcon size={20} />
            </Button>
            {/* Page indicator */}
            <span className='text-muted-foreground text-xs'>
              {currentPage} / {totalPages}
            </span>
            {/* Next button */}
            <Button
              variant='ghost'
              size='icon'
              disabled={currentPage === totalPages || loading}
              onClick={() =>
                setCurrentPage(Math.min(currentPage + 1, totalPages))
              }
              aria-label='Next'
              className='rounded-full'
            >
              <ChevronRightIcon size={20} />
            </Button>
            {/* Results per page (short mobile-friendly select) */}
            <Select
              value={pageSize.toString()}
              onValueChange={(value) => {
                setPageSize(parseInt(value));
                setCurrentPage(1);
              }}
              aria-label='Results per page'
            >
              <SelectTrigger className='h-8 w-14 px-2'>
                <SelectValue placeholder='Rows' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='10'>10</SelectItem>
                <SelectItem value='20'>20</SelectItem>
                <SelectItem value='50'>50</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {/* Range and items info, visible on mobile only and scrolled */}
          <div className='text-muted-foreground mt-1 text-center text-[11px]'>
            Showing {(currentPage - 1) * pageSize + 1}-
            {Math.min(currentPage * pageSize, totalItems)} of {totalItems}
          </div>
        </div>
      )}

      {/* Transaction Modal */}
      {selectedTransaction && (
        <TransactionModal
          transaction={selectedTransaction}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedTransaction(null);
          }}
          formatAmount={formatAmount}
          statusColors={statusColors}
          methodColors={methodColors}
        />
      )}
    </>
  );
}

const TransactionCard = ({
  transaction,
  onView,
  formatAmount,
  getAmountColor,
  getAmountPrefix,
  statusColors,
  methodColors
}: {
  transaction: any;
  onView: (transaction: any) => void;
  formatAmount: (amount: number) => string;
  getAmountColor: (type: TransactionType) => string;
  getAmountPrefix: (type: TransactionType) => string;
  statusColors: Record<TransactionStatus, string>;
  methodColors: Record<Channel, string>;
}) => {
  return (
    <div className='border-border border-b px-4 pb-1'>
      <div className='space-y-3'>
        {/* Header */}
        <div className=' '>
          <div className='flex items-start justify-between'>
            <div className=''>
              <div className='flex items-center gap-2'>
                <h3 className='text-sm font-semibold'>
                  {transaction.type === TransactionType.AGENT_FUND_TRANSFER
                    ? 'Deposit'
                    : transaction.type === TransactionType.DEPOSIT
                      ? 'Deposit'
                      : transaction.type === TransactionType.WITHDRAWAL
                        ? 'Withdrawal'
                        : transaction.type === TransactionType.AGENT_TOP_UP
                          ? 'Top Up'
                          : transaction.type ===
                              TransactionType.AGENT_COMMISSION
                            ? 'Commission'
                            : transaction.type === TransactionType.AGENT_PAYOUT
                              ? 'Withdrawal'
                              : transaction.type
                                  .replace(/_/g, ' ')
                                  .toLowerCase()}
                </h3>
                <span
                  className={` ${methodColors[transaction.channel as Channel]} rounded-full p-1 text-[8px] font-medium`}
                >
                  {transaction.channel}
                </span>
              </div>
              <p className='flex items-center gap-1 text-xs text-gray-900'>
                <span>
                  {transaction.referenceId &&
                    `TrxID: ${transaction.referenceId}`}
                </span>
                {/* add copy icon */}
                <button
                  onClick={() =>
                    copyToClipboard(
                      transaction.referenceId || '',
                      'Reference ID'
                    )
                  }
                  className='size-5 cursor-pointer rounded-full p-1 text-gray-900 hover:bg-gray-50'
                >
                  <Copy className='size-3' />
                </button>
              </p>
              {transaction.channel && (
                <span className='rounded-full text-[10px] text-gray-900'>
                  Payment Method: {transaction.channel}
                </span>
              )}
            </div>
            <div className='text-right'>
              <p
                className={`text-sm font-medium ${getAmountColor(transaction.type)}`}
              >
                {getAmountPrefix(transaction.type)}{' '}
                {formatAmount(transaction.amount)}
              </p>
              {/* date */}
              <p className='text-muted-foreground text-xs'>
                {format(transaction.createdAt, 'hh:mma dd, MMMM, yyyy')}
              </p>
              {/* action icon mini button */}
              <div className='mt-2 flex flex-wrap justify-end gap-2'>
                {/* View button for all transactions */}
                <Button
                  onClick={() => onView(transaction)}
                  variant='outline'
                  size='sm'
                  className='size-5 rounded-full p-1 hover:bg-blue-50'
                  title='View Transaction Details'
                >
                  <Eye className='size-3' />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
