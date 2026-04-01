'use client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  IconArrowDown,
  IconArrowUp,
  IconChevronLeft,
  IconChevronRight,
  IconReceipt,
  IconTrendingUp,
  IconWallet
} from '@tabler/icons-react';
import { format } from 'date-fns';
import { DollarSign, Loader2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useState } from 'react';

interface Transaction {
  id: string;
  type: string;
  status: string;
  amount: number;
  description?: string;
  referenceId?: string;
  transactionId?: string;
  channel?: string;
  createdAt: string;
  updatedAt: string;
  wallet: {
    user: {
      name: string;
      username: string;
    };
  };
}

interface TransactionHistoryTableProps {
  transactions: Transaction[];
  currency?: string;
  isLoading?: boolean;
  page: number;
  limit: number;
  totalItems: number;
}

export const TransactionHistoryTable: React.FC<
  TransactionHistoryTableProps
> = ({
  transactions = [],
  currency = 'BDT',
  isLoading = false,
  page,
  limit,
  totalItems
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(page);
  const itemsPerPage = limit;

  const getTransactionTypeIcon = (type: string) => {
    // Match Prisma TransactionType enum: DEPOSIT, WITHDRAWAL, BET, WIN, REFUND, ROLLBACK, BONUS, etc.
    switch (type) {
      case 'DEPOSIT':
        return <IconArrowUp className='h-4 w-4 text-green-600' />;
      case 'WITHDRAWAL':
        return <IconArrowDown className='h-4 w-4 text-red-600' />;
      case 'BET':
        return <DollarSign className='h-4 w-4 text-blue-600' />;
      case 'WIN':
        return <IconTrendingUp className='h-4 w-4 text-green-600' />;
      case 'REFUND':
        return <IconReceipt className='h-4 w-4 text-yellow-600' />;
      case 'BONUS':
        return <IconWallet className='h-4 w-4 text-purple-600' />;
      case 'ROLLBACK':
        return <IconReceipt className='h-4 w-4 text-red-600' />;
      default:
        return <IconReceipt className='h-4 w-4 text-gray-600' />;
    }
  };

  const normalizeStatus = (status: string) => {
    // Map Prisma TransactionStatus to nicer UI labels
    if (status === 'SUCCESS') return 'COMPLETED';
    if (status === 'REVERSED') return 'CANCELLED';
    return status;
  };

  const getStatusColor = (status: string) => {
    const s = normalizeStatus(status);
    switch (s) {
      case 'COMPLETED':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'PENDING':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'FAILED':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'CANCELLED':
        return 'text-gray-600 bg-gray-50 border-gray-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const formatTransactionType = (type: string) => {
    return type.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  };

  const formatStatus = (status: string) => {
    const s = normalizeStatus(status);
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  };

  const formatAmount = (amount: number, type: string) => {
    // Positive for DEPOSIT, WIN, REFUND, BONUS; BET and withdrawals show as negative
    const isPositive = ['DEPOSIT', 'WIN', 'REFUND', 'BONUS'].includes(type);
    const prefix = isPositive ? '+' : '-';
    return `${prefix}${Math.abs(amount).toFixed(2)} ${currency}`;
  };

  const getAmountColor = (type: string) => {
    const isPositive = ['DEPOSIT', 'WIN', 'REFUND', 'BONUS'].includes(type);
    return isPositive ? 'text-green-600' : 'text-red-600';
  };

  // Filter transactions
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.description
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      transaction.referenceId
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      transaction.transactionId
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      transaction.wallet.user.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      transaction.wallet.user.username
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesType = typeFilter === 'all' || transaction.type === typeFilter;
    const matchesStatus =
      statusFilter === 'all' || transaction.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Pagination (server-side: we already receive only the current page of `transactions`)
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const paginatedTransactions = filteredTransactions;

  useEffect(() => {
    setCurrentPage(page);
  }, [page]);

  const updatePageInUrl = (newPage: number) => {
    const params = new URLSearchParams(searchParams?.toString() || '');
    params.set('page', String(newPage));
    params.set('perPage', String(itemsPerPage));
    router.push(`?${params.toString()}`);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='flex h-64 items-center justify-center'>
            <div className='h-8 w-8 animate-spin rounded-full border-b-2 border-gray-900'>
              <Loader2 className='h-4 w-4 text-gray-900' />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <IconReceipt className='h-5 w-5' />
          Transaction History ({totalItems})
        </CardTitle>
      </CardHeader>

      <CardContent>
        {paginatedTransactions.length === 0 ? (
          <div className='py-8 text-center'>
            <IconReceipt className='mx-auto mb-4 h-12 w-12 text-gray-400' />
            <h3 className='mb-2 text-lg font-medium text-gray-900'>
              No transactions found
            </h3>
            <p className='text-gray-500'>
              {searchTerm || typeFilter !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your filters to see more results.'
                : 'This user has no transaction history yet.'}
            </p>
          </div>
        ) : (
          <>
            <ScrollArea className='h-[500px] rounded-md border'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Trnx ID</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Channel</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Reference</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <div className='flex items-center gap-2'>
                          {getTransactionTypeIcon(transaction.type)}
                          <span className='font-medium'>
                            {formatTransactionType(transaction.type)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className='font-mono text-xs text-gray-600'>
                          {transaction.transactionId}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`font-semibold ${getAmountColor(transaction.type)}`}
                        >
                          {formatAmount(transaction.amount, transaction.type)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(transaction.status)}>
                          {formatStatus(transaction.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {transaction.channel ? (
                          <span className='text-sm text-gray-600 capitalize'>
                            {transaction.channel.toLowerCase()}
                          </span>
                        ) : (
                          <span className='text-sm text-gray-400'>-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className='text-sm text-gray-600'>
                          {format(
                            new Date(transaction.createdAt),
                            'MMM dd, yyyy'
                          )}
                        </div>
                        <div className='text-xs text-gray-400'>
                          {format(new Date(transaction.createdAt), 'HH:mm:ss')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className='max-w-32'>
                          {transaction.referenceId ? (
                            <p className='truncate font-mono text-xs text-gray-600'>
                              {transaction.referenceId}
                            </p>
                          ) : transaction.transactionId ? (
                            <p className='truncate font-mono text-xs text-gray-600'>
                              {transaction.transactionId}
                            </p>
                          ) : (
                            <span className='text-xs text-gray-400'>-</span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className='mt-4 flex items-center justify-between'>
                <div className='text-sm text-gray-500'>
                  Showing {(currentPage - 1) * itemsPerPage + 1} –{' '}
                  {Math.min(currentPage * itemsPerPage, totalItems)} of{' '}
                  {totalItems} transactions
                </div>
                <div className='flex items-center gap-2'>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      updatePageInUrl(Math.max(currentPage - 1, 1))
                    }
                    disabled={currentPage === 1}
                  >
                    <IconChevronLeft className='h-4 w-4' />
                    Previous
                  </Button>
                  <div className='flex items-center gap-1'>
                    {/* Smart page number display for large datasets */}
                    {(() => {
                      const buttons: React.ReactNode[] = [];

                      const createButton = (
                        pageNumber: number,
                        label?: string
                      ) => (
                        <Button
                          key={pageNumber + (label ?? '')}
                          variant={
                            currentPage === pageNumber ? 'default' : 'outline'
                          }
                          size='sm'
                          onClick={() => updatePageInUrl(pageNumber)}
                          className='h-8 min-w-8 px-2'
                        >
                          {label ?? pageNumber}
                        </Button>
                      );

                      const addEllipsis = (key: string) =>
                        buttons.push(
                          <span
                            key={key}
                            className='px-1 text-xs text-gray-500'
                          >
                            ...
                          </span>
                        );

                      // Always show first page
                      buttons.push(createButton(1));

                      const windowSize = 1; // show 1 page before/after current
                      const startWindow = Math.max(2, currentPage - windowSize);
                      const endWindow = Math.min(
                        totalPages - 1,
                        currentPage + windowSize
                      );

                      if (startWindow > 2) {
                        addEllipsis('start-ellipsis');
                      }

                      for (let p = startWindow; p <= endWindow; p++) {
                        buttons.push(createButton(p));
                      }

                      if (endWindow < totalPages - 1) {
                        addEllipsis('end-ellipsis');
                      }

                      if (totalPages > 1) {
                        buttons.push(createButton(totalPages));
                      }

                      return buttons;
                    })()}
                  </div>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() =>
                      updatePageInUrl(Math.min(currentPage + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                  >
                    Next
                    <IconChevronRight className='h-4 w-4' />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};
