'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { getAgentTransactionsForAdmin } from '@/lib/actions/agent.actions';
import { TransactionStatus, TransactionType } from '@prisma/client';
import { format } from 'date-fns';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Loader2,
  Search,
  TrendingUp
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface AgentTransaction {
  id: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  description: string;
  referenceId: string;
  channel?: string;
  createdAt: string;
  metadata?: any;
}

interface AgentTransactionsTableProps {
  agentId: string;
}

export function AgentTransactionsTable({
  agentId
}: AgentTransactionsTableProps) {
  const [transactions, setTransactions] = useState<AgentTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'all'>(
    'all'
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      const result = await getAgentTransactionsForAdmin(agentId, {
        page: currentPage,
        limit: 20,
        type: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: searchTerm || undefined
      });

      if (result.success) {
        setTransactions(result.transactions);
        setTotalPages(result.totalPages);
        setTotal(result.total);
      } else {
        toast.error(result.error || 'Failed to fetch transactions');
      }
    } catch (error) {
      toast.error('Failed to fetch transactions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [currentPage, searchTerm, typeFilter, statusFilter]);

  const getTypeIcon = (type: TransactionType) => {
    switch (type) {
      case TransactionType.AGENT_FUND_TRANSFER:
        return <ArrowDown className='h-4 w-4 text-green-600' />;
      case TransactionType.AGENT_PAYOUT:
        return <ArrowUp className='h-4 w-4 text-red-600' />;
      case TransactionType.AGENT_COMMISSION:
        return <TrendingUp className='h-4 w-4 text-blue-600' />;
      case TransactionType.AGENT_TOP_UP:
        return <ArrowUpDown className='h-4 w-4 text-purple-600' />;
      default:
        return <ArrowUpDown className='h-4 w-4 text-gray-600' />;
    }
  };

  const getTypeBadge = (type: TransactionType) => {
    switch (type) {
      case TransactionType.AGENT_FUND_TRANSFER:
        return (
          <Badge variant='default' className='bg-green-100 text-green-800'>
            Deposit
          </Badge>
        );
      case TransactionType.AGENT_PAYOUT:
        return <Badge variant='destructive'>Withdrawal</Badge>;
      case TransactionType.AGENT_COMMISSION:
        return (
          <Badge variant='secondary' className='bg-blue-100 text-blue-800'>
            Commission
          </Badge>
        );
      case TransactionType.AGENT_TOP_UP:
        return (
          <Badge variant='outline' className='bg-purple-100 text-purple-800'>
            Top-up
          </Badge>
        );
      default:
        return <Badge variant='outline'>Unknown</Badge>;
    }
  };

  const getStatusBadge = (status: TransactionStatus) => {
    switch (status) {
      case TransactionStatus.SUCCESS:
        return (
          <Badge variant='default' className='bg-green-100 text-green-800'>
            Success
          </Badge>
        );
      case TransactionStatus.PENDING:
        return <Badge variant='secondary'>Pending</Badge>;
      case TransactionStatus.FAILED:
        return <Badge variant='destructive'>Failed</Badge>;
      case TransactionStatus.CANCELLED:
        return <Badge variant='outline'>Cancelled</Badge>;
      default:
        return <Badge variant='outline'>Unknown</Badge>;
    }
  };

  const getAmountColor = (type: TransactionType) => {
    switch (type) {
      case TransactionType.AGENT_FUND_TRANSFER:
      case TransactionType.AGENT_COMMISSION:
      case TransactionType.AGENT_TOP_UP:
        return 'text-green-600';
      case TransactionType.AGENT_PAYOUT:
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getAmountPrefix = (type: TransactionType) => {
    switch (type) {
      case TransactionType.AGENT_FUND_TRANSFER:
      case TransactionType.AGENT_COMMISSION:
      case TransactionType.AGENT_TOP_UP:
        return '+';
      case TransactionType.AGENT_PAYOUT:
        return '-';
      default:
        return '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <TrendingUp className='h-5 w-5' />
          Agent Transactions
        </CardTitle>
        <CardDescription>
          View and manage agent transaction history
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className='mb-6 flex flex-col gap-4 sm:flex-row'>
          <div className='flex-1'>
            <div className='relative'>
              <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
              <Input
                placeholder='Search transactions...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='pl-10'
              />
            </div>
          </div>
          <Select
            value={typeFilter}
            onValueChange={(value: any) => setTypeFilter(value)}
          >
            <SelectTrigger className='w-full sm:w-48'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Types</SelectItem>
              <SelectItem value={TransactionType.AGENT_FUND_TRANSFER}>
                Fund Transfers
              </SelectItem>
              <SelectItem value={TransactionType.AGENT_PAYOUT}>
                Payouts
              </SelectItem>
              <SelectItem value={TransactionType.AGENT_COMMISSION}>
                Commissions
              </SelectItem>
              <SelectItem value={TransactionType.AGENT_TOP_UP}>
                Top-ups
              </SelectItem>
            </SelectContent>
          </Select>
          <Select
            value={statusFilter}
            onValueChange={(value: any) => setStatusFilter(value)}
          >
            <SelectTrigger className='w-full sm:w-48'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Status</SelectItem>
              <SelectItem value={TransactionStatus.SUCCESS}>Success</SelectItem>
              <SelectItem value={TransactionStatus.PENDING}>Pending</SelectItem>
              <SelectItem value={TransactionStatus.FAILED}>Failed</SelectItem>
              <SelectItem value={TransactionStatus.CANCELLED}>
                Cancelled
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Transactions List */}
        {isLoading ? (
          <div className='flex items-center justify-center py-8'>
            <Loader2 className='mr-2 h-6 w-6 animate-spin' />
            <span>Loading transactions...</span>
          </div>
        ) : transactions.length === 0 ? (
          <div className='py-8 text-center text-gray-500'>
            <TrendingUp className='mx-auto mb-4 h-12 w-12 text-gray-300' />
            <p>No transactions found</p>
          </div>
        ) : (
          <div className='space-y-3'>
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className='rounded-lg border p-4 transition-colors hover:bg-gray-50'
              >
                <div className='flex items-center justify-between'>
                  <div className='flex items-center gap-4'>
                    {getTypeIcon(transaction.type)}
                    <div>
                      <div className='font-medium'>
                        {transaction.description}
                      </div>
                      <div className='text-sm text-gray-500'>
                        Ref: {transaction.referenceId}
                        {transaction.channel && ` • ${transaction.channel}`}
                      </div>
                    </div>
                  </div>

                  <div className='flex items-center gap-4'>
                    <div className='text-right'>
                      <div
                        className={`font-bold ${getAmountColor(transaction.type)}`}
                      >
                        {getAmountPrefix(transaction.type)}৳
                        {transaction.amount.toLocaleString()}
                      </div>
                      <div className='text-sm text-gray-500'>
                        {format(
                          new Date(transaction.createdAt),
                          'MMM dd, HH:mm'
                        )}
                      </div>
                    </div>

                    <div className='flex flex-col gap-1'>
                      {getTypeBadge(transaction.type)}
                      {getStatusBadge(transaction.status)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className='mt-6 flex items-center justify-between'>
            <div className='text-sm text-gray-500'>
              Showing {transactions.length} of {total} transactions
            </div>
            <div className='flex gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              <Button
                variant='outline'
                size='sm'
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
