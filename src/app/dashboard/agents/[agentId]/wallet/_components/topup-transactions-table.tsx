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
import {
  getAgentTopUpRequestsForAdmin,
  verifyAgentTopUp
} from '@/lib/actions/agent.actions';
import { TopUpStatus } from '@prisma/client';
import { format } from 'date-fns';
import {
  Calendar,
  CheckCircle,
  DollarSign,
  Eye,
  Loader2,
  Search,
  XCircle
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface TopUpTransaction {
  id: string;
  amount: number;
  currency: string;
  method: string;
  reference: string;
  evidenceImage?: string;
  status: TopUpStatus;
  createdAt: string;
  verifiedAt?: string | null;
}

interface TopUpTransactionsTableProps {
  agentId: string;
  adminId: string;
}

export function TopUpTransactionsTable({
  agentId,
  adminId
}: TopUpTransactionsTableProps) {
  const [transactions, setTransactions] = useState<TopUpTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<TopUpStatus | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      const res = await getAgentTopUpRequestsForAdmin(agentId, {
        page: currentPage,
        limit: 10,
        search: searchTerm || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      if (res.success) {
        setTransactions(res.topUps as any);
        setTotalPages(res.totalPages);
      } else {
        toast.error((res as any).error || 'Failed to fetch transactions');
      }
    } catch (error) {
      toast.error('Failed to fetch transactions');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [currentPage, searchTerm, statusFilter]);

  const handleVerify = async (topUpId: string, isApproved: boolean) => {
    try {
      const result = await verifyAgentTopUp(topUpId, isApproved);
      if (result.success) {
        toast.success(
          `Top-up ${isApproved ? 'approved' : 'rejected'} successfully`
        );
        fetchTransactions();
      } else {
        toast.error(result.error || 'Verification failed');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case TopUpStatus.APPROVED:
        return (
          <Badge variant='default' className='bg-green-100 text-green-800'>
            Approved
          </Badge>
        );
      case TopUpStatus.REJECTED:
        return <Badge variant='destructive'>Rejected</Badge>;
      default:
        return <Badge variant='secondary'>Pending</Badge>;
    }
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'BINANCE':
        return '🟡';
      case 'BANK':
        return '🏦';
      default:
        return '💰';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <DollarSign className='h-5 w-5' />
          Top-up Transactions
        </CardTitle>
        <CardDescription>
          Manage agent top-up requests and verifications
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className='mb-6 flex flex-col gap-4 sm:flex-row'>
          <div className='flex-1'>
            <div className='relative'>
              <Search className='absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400' />
              <Input
                placeholder='Search by reference, agent name...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='pl-10'
              />
            </div>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className='w-full sm:w-48'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Status</SelectItem>
              <SelectItem value={TopUpStatus.PENDING}>Pending</SelectItem>
              <SelectItem value={TopUpStatus.APPROVED}>Approved</SelectItem>
              <SelectItem value={TopUpStatus.REJECTED}>Rejected</SelectItem>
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
            <DollarSign className='mx-auto mb-4 h-12 w-12 text-gray-300' />
            <p>No top-up transactions found</p>
          </div>
        ) : (
          <div className='space-y-4'>
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className='rounded-lg border p-4 transition-colors hover:bg-gray-50'
              >
                <div className='flex items-start justify-between'>
                  <div className='flex-1'>
                    <div className='mb-2 flex items-center gap-3'>
                      <span className='text-2xl'>
                        {getMethodIcon(transaction.method)}
                      </span>
                      <div>
                        <div className='font-medium'>
                          {transaction.amount.toLocaleString()}{' '}
                          {transaction.currency}
                        </div>
                        <div className='text-sm text-gray-500'>
                          via {transaction.method} • Ref:{' '}
                          {transaction.reference}
                        </div>
                      </div>
                    </div>

                    <div className='mb-2 flex items-center gap-4 text-sm text-gray-600'>
                      <div className='flex items-center gap-1'>
                        <Calendar className='h-4 w-4' />
                        {format(
                          new Date(transaction.createdAt),
                          'MMM dd, yyyy HH:mm'
                        )}
                      </div>
                    </div>

                    {transaction.evidenceImage && (
                      <div className='mt-2'>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() =>
                            window.open(transaction.evidenceImage, '_blank')
                          }
                        >
                          <Eye className='mr-1 h-4 w-4' />
                          View Evidence
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className='flex items-center gap-2'>
                    {getStatusBadge(transaction.status)}

                    {transaction.status === 'PENDING' && (
                      <div className='flex gap-1'>
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={() => handleVerify(transaction.id, true)}
                          className='text-green-600 hover:text-green-700'
                        >
                          <CheckCircle className='h-4 w-4' />
                        </Button>
                        <Button
                          size='sm'
                          variant='outline'
                          onClick={() => handleVerify(transaction.id, false)}
                          className='text-red-600 hover:text-red-700'
                        >
                          <XCircle className='h-4 w-4' />
                        </Button>
                      </div>
                    )}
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
              Page {currentPage} of {totalPages}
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
