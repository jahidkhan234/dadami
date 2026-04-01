'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent } from '@/components/ui/card';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput
} from '@/components/ui/input-group';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink
} from '@/components/ui/pagination';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { usePagination } from '@/hooks/use-pagination';
import {
  approveAgentTransaction,
  declineAgentTransaction,
  getAgentTransactions
} from '@/lib/actions/agent.actions';
import { Channel, TransactionStatus, TransactionType } from '@prisma/client';
import { format } from 'date-fns';
import {
  ArrowRight,
  CalendarIcon,
  CheckCircle,
  ChevronLeftIcon,
  ChevronRightIcon,
  Copy,
  Filter,
  FilterIcon,
  Loader2,
  RefreshCcwIcon,
  XCircle
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import TransactionModal from './transaction-modal';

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
} as const;

// interface DepositTransactionsProps {
//   agentId: string;
// }

interface DepositTransaction {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  channel?: Channel;
  amount: number; // Using number instead of Decimal for frontend
  providerTxnId?: string;
  idempotencyKey?: string;
  description?: string;
  referenceId?: string;
  trxId?: string;
  transactionId?: string;
  chargedAmount?: string;
  fee?: string;
  paymentMethod?: string;
  gatewayInvoiceId?: string;
  failureReason?: string;
  processedAt?: Date;
  walletId: string;
  userId: string;
  metadata?: {
    userId?: string;
    method?: string;
    [key: string]: any; // For other possible metadata properties
  };
  createdAt: Date;
  updatedAt: Date;
}

export default function DepositTransactions() {
  const [transactions, setTransactions] = useState<DepositTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('ALL');
  const [channelFilter, setChannelFilter] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [selectedTransaction, setSelectedTransaction] =
    useState<DepositTransaction | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Pagination hook
  const { pages, showLeftEllipsis, showRightEllipsis } = usePagination({
    currentPage,
    totalPages,
    paginationItemsToDisplay: 5
  });

  console.log({ transactions });
  // Fetch transactions
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const result = await getAgentTransactions({
        page: currentPage,
        limit: pageSize,
        type: TransactionType.AGENT_FUND_TRANSFER,
        status:
          statusFilter !== 'ALL'
            ? (statusFilter as TransactionStatus)
            : undefined,
        search: searchTerm || undefined
      });

      if (result.success && result.transactions) {
        setTransactions(result?.transactions as DepositTransaction[]);
        setTotalPages(result.totalPages || 1);
        setTotalItems(result.total || 0);
      } else {
        toast.error(result.error || 'Failed to fetch transactions');
      }
    } catch (error) {
      toast.error('Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [currentPage, statusFilter, searchTerm, pageSize]);

  // Filter transactions
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (transaction.referenceId &&
        transaction.referenceId
          .toLowerCase()
          .includes(searchTerm.toLowerCase()));

    const matchesStatus =
      statusFilter === 'ALL' || transaction.status === statusFilter;

    const matchesChannel =
      channelFilter === 'ALL' ||
      (transaction.channel &&
        transaction.channel.toUpperCase() === channelFilter);

    const matchesDate = (() => {
      if (dateFilter === 'ALL') return true;
      if (selectedDate) {
        const transactionDate = new Date(transaction.createdAt);
        const filterDate = new Date(selectedDate);
        return transactionDate.toDateString() === filterDate.toDateString();
      }
      return true;
    })();

    return matchesSearch && matchesStatus && matchesChannel && matchesDate;
  });

  const handleSearch = () => {
    setCurrentPage(1);
    fetchTransactions();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setDateFilter('ALL');
    setChannelFilter('ALL');
    setSelectedDate(undefined);
    setCurrentPage(1);
    fetchTransactions();
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setDateFilter('CUSTOM');
    setIsCalendarOpen(false);
  };

  const formatAmount = (amount: number) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT'
    })
      .format(amount)
      .replace('BDT', '৳');
  };

  return (
    <div className='space-y-4 border-t border-white pt-4'>
      {/* Filters */}
      <div className='sticky top-[74px] rounded-xl bg-white/50 py-4 backdrop-blur-sm'>
        <div className='border-border space-y-1.5 rounded-lg border p-1 py-2 shadow'>
          <div className='flex items-center gap-2'>
            <div className='text-card-foreground text-sm font-medium'>
              Trx Deposit Filters
            </div>
            <FilterIcon className='size-4' />
            <button
              className='flex size-5 w-fit items-center justify-center rounded-sm border p-1'
              onClick={fetchTransactions}
            >
              <RefreshCcwIcon
                className={`size-3 ${loading ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
          <div className='space-y-4'>
            {/* Status, Channel and Date Filters */}
            <div className='flex flex-wrap gap-1.5'>
              <div className='space-y-2'>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className='max-h-8 gap-0.5 px-2 text-xs'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='ALL'>All Status</SelectItem>
                    {Object.keys(TransactionStatus).map((status) => (
                      <SelectItem key={status} value={status}>
                        {status.replace(/_/g, ' ').toLowerCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <Select value={channelFilter} onValueChange={setChannelFilter}>
                  <SelectTrigger className='max-h-8 gap-0.5 px-2 text-xs'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='ALL'>All Channels</SelectItem>
                    {Object.keys(Channel).map((channel) => (
                      <SelectItem key={channel} value={channel}>
                        {channel.replace(/_/g, ' ').toLowerCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant='outline'
                      size='sm'
                      className='flex h-8 w-fit items-center justify-center p-2 text-left text-xs font-normal'
                    >
                      {!selectedDate && <CalendarIcon className='size-4' />}
                      {selectedDate && format(selectedDate, 'MMM dd, yyyy')}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className='w-auto p-0' align='start'>
                    <Calendar
                      mode='single'
                      selected={selectedDate}
                      onSelect={handleDateSelect}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Clear Filters */}
              <div>
                {(searchTerm ||
                  statusFilter !== 'ALL' ||
                  channelFilter !== 'ALL' ||
                  selectedDate) && (
                  <Button
                    onClick={clearFilters}
                    variant='outline'
                    size='sm'
                    className='p-2 text-xs'
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>
            {/* Search */}
          </div>
        </div>
        <div className='mt-2'>
          <InputGroup className='h-12 rounded-full px-2'>
            <InputGroupInput
              placeholder='Search Trx ID'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className='text'
            />
            <InputGroupAddon align='inline-end'>
              <InputGroupButton
                variant='secondary'
                size='sm'
                onClick={handleSearch}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className='h-4 w-4 animate-spin' />
                ) : (
                  'Search'
                )}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </div>

        <div className='text-card-foreground mt-1 text-sm font-medium'>
          Showing{' '}
          {totalItems > 0 ? ` ${totalItems} transactions` : 'No transactions'}
        </div>
      </div>

      {/* Transactions List */}
      <div className='space-y-3 overflow-hidden'>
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
        ) : filteredTransactions.length === 0 ? (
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
          filteredTransactions.map((transaction) => (
            <TransactionCard
              key={transaction.id}
              transaction={transaction}
              fetchTransactions={fetchTransactions}
              onView={(transaction) => {
                setSelectedTransaction(transaction);
                setIsModalOpen(true);
              }}
              formatAmount={formatAmount}
              statusColors={statusColors}
              methodColors={methodColors}
            />
          ))
        )}
      </div>

      {/* Professional Pagination */}
      {totalPages > 1 && (
        <div className='flex items-center justify-between gap-3 border-t pt-4'>
          {/* Page number information */}
          <p
            className='text-muted-foreground flex-1 text-sm whitespace-nowrap'
            aria-live='polite'
          >
            Page <span className='text-foreground'>{currentPage}</span> of{' '}
            <span className='text-foreground'>{totalPages}</span>
            {totalItems > 0 && (
              <span className='ml-2'>
                • Showing {(currentPage - 1) * pageSize + 1} to{' '}
                {Math.min(currentPage * pageSize, totalItems)} of {totalItems}{' '}
                transactions
              </span>
            )}
          </p>

          {/* Pagination */}
          <div className='grow'>
            <Pagination>
              <PaginationContent>
                {/* Previous page button */}
                <PaginationItem>
                  <PaginationLink
                    size='icon'
                    className='aria-disabled:pointer-events-none aria-disabled:opacity-50'
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    aria-label='Go to previous page'
                    aria-disabled={currentPage === 1 || loading}
                    role={currentPage === 1 || loading ? 'link' : undefined}
                    style={{
                      cursor:
                        currentPage === 1 || loading ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <ChevronLeftIcon size={16} aria-hidden='true' />
                  </PaginationLink>
                </PaginationItem>

                {/* Left ellipsis (...) */}
                {showLeftEllipsis && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}

                {/* Page number links */}
                {pages.map((page) => (
                  <PaginationItem key={page}>
                    <PaginationLink
                      size='icon'
                      onClick={() => setCurrentPage(page)}
                      isActive={page === currentPage}
                      style={{ cursor: loading ? 'not-allowed' : 'pointer' }}
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                ))}

                {/* Right ellipsis (...) */}
                {showRightEllipsis && (
                  <PaginationItem>
                    <PaginationEllipsis />
                  </PaginationItem>
                )}

                {/* Next page button */}
                <PaginationItem>
                  <PaginationLink
                    size='icon'
                    className='aria-disabled:pointer-events-none aria-disabled:opacity-50'
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    aria-label='Go to next page'
                    aria-disabled={currentPage === totalPages || loading}
                    role={
                      currentPage === totalPages || loading ? 'link' : undefined
                    }
                    style={{
                      cursor:
                        currentPage === totalPages || loading
                          ? 'not-allowed'
                          : 'pointer'
                    }}
                  >
                    <ChevronRightIcon size={16} aria-hidden='true' />
                  </PaginationLink>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>

          {/* Results per page */}
          <div className='flex flex-1 justify-end'>
            <Select
              value={pageSize.toString()}
              onValueChange={(value) => {
                setPageSize(parseInt(value));
                setCurrentPage(1); // Reset to first page when changing page size
              }}
              aria-label='Results per page'
            >
              <SelectTrigger
                id='results-per-page'
                className='w-fit whitespace-nowrap'
              >
                <SelectValue placeholder='Select number of results' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='10'>10 / page</SelectItem>
                <SelectItem value='20'>20 / page</SelectItem>
                <SelectItem value='50'>50 / page</SelectItem>
                <SelectItem value='100'>100 / page</SelectItem>
              </SelectContent>
            </Select>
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
    </div>
  );
}

const TransactionCard = ({
  transaction,
  fetchTransactions,
  onView,
  formatAmount,
  statusColors,
  methodColors
}: {
  transaction: DepositTransaction;
  fetchTransactions: () => void;
  onView: (transaction: DepositTransaction) => void;
  formatAmount: (amount: number) => string;
  statusColors: Record<TransactionStatus, string>;
  methodColors: Record<Channel, string>;
}) => {
  const handleApprove = async (transactionId: string) => {
    try {
      const result = await approveAgentTransaction(transactionId);
      if (result.success) {
        toast.success('Transaction approved successfully');
        fetchTransactions(); // Refresh the list
      } else {
        toast.error(result.error || 'Failed to approve transaction');
      }
    } catch (error) {
      toast.error('Failed to approve transaction');
    }
  };

  const handleDecline = async (transactionId: string) => {
    try {
      const result = await declineAgentTransaction(
        transactionId,
        'Declined by agent'
      );
      if (result.success) {
        toast.success('Transaction declined');
        fetchTransactions(); // Refresh the list
      } else {
        toast.error(result.error || 'Failed to decline transaction');
      }
    } catch (error) {
      toast.error('Failed to decline transaction');
    }
  };

  const handleView = () => {
    onView(transaction);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`TrxID copied to clipboard`);
  };

  return (
    <div className='border-border border-b px-4 pb-1'>
      <div className='space-y-3'>
        {/* Header */}
        <div className=' '>
          <div className='flex items-start justify-between'>
            <div className=''>
              <div className='flex items-center gap-2'>
                <h3 className='text-sm font-semibold'>
                  {transaction.metadata?.accountNumber ||
                  transaction.type === TransactionType.AGENT_FUND_TRANSFER
                    ? 'Deposit'
                    : transaction.type === TransactionType.DEPOSIT
                      ? 'Deposit'
                      : transaction.type.replace(/_/g, ' ').toLowerCase()}
                </h3>
                <span
                  className={` ${statusColors[transaction.status as TransactionStatus]} rounded-full p-1 text-[8px] font-medium`}
                >
                  {transaction.status}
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
              <p className='text-sm font-medium text-red-600'>
                - {formatAmount(transaction.amount)}
              </p>
              {/* date */}
              <p className='text-muted-foreground text-xs'>
                {format(transaction.createdAt, 'hh:mma dd, MMMM, yyyy')}
              </p>
              {/* action icon mini button */}
              <div className='mt-2 flex flex-wrap justify-end gap-2'>
                {transaction.status === 'PENDING' ? (
                  <>
                    <Button
                      onClick={() => handleApprove(transaction.id)}
                      variant='outline'
                      size='sm'
                      className='size-5 rounded-full p-1 text-green-600 hover:bg-green-50'
                      title='Approve Transaction'
                    >
                      <CheckCircle className='size-3' />
                    </Button>
                    <Button
                      onClick={() => handleDecline(transaction.id)}
                      variant='outline'
                      size='sm'
                      className='size-5 rounded-full p-1 text-red-600 hover:bg-red-50'
                      title='Decline Transaction'
                    >
                      <XCircle className='size-3' />
                    </Button>
                  </>
                ) : null}

                {/* View button for all transactions */}
                <Button
                  onClick={handleView}
                  variant='outline'
                  size='sm'
                  className='size-5 rounded-full p-1 hover:bg-blue-50'
                  title='View Transaction Details'
                >
                  <ArrowRight className='size-3' />
                </Button>
              </div>
            </div>
          </div>

          {/* Transaction Info */}
          {/* <div className='space-y-1'>
            <p className='text-card-foreground font-medium'>
              {transaction.description || 'Deposit Transaction'}
            </p>
            {transaction.referenceId && (
              <p className='text-muted-foreground text-sm'>
                Ref: {transaction.referenceId}
              </p>
            )}
            {transaction.channel && (
              <span
                className={`rounded-full px-2 py-1 text-xs font-medium ${methodColors[transaction.channel]}`}
              >
                {transaction.channel}
              </span>
            )}
            {transaction.metadata && (
              <div className='text-muted-foreground text-sm'>
                {transaction.metadata.userId && (
                  <p>User ID: {transaction.metadata.userId}</p>
                )}
                {transaction.metadata.method && (
                  <p>Method: {transaction.metadata.method}</p>
                )}
                {transaction.metadata.referral && (
                  <p>Referral: {transaction.metadata.referral}</p>
                )}
              </div>
            )}
          </div> */}
        </div>
      </div>
    </div>
  );
};
