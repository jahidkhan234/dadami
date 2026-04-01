'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { TopUpProof } from '@prisma/client';
import { format } from 'date-fns';
import { Eye, Search, SortAsc, SortDesc } from 'lucide-react';
import { useState } from 'react';
import { TopUpDetailsModal } from './topup-details-modal';

const methodIcons = {
  BINANCE: '₿',
  BANK: '🏦',
  CASH: '💵',
  CRYPTO: '₿',
  OTHER: '📄'
};

const methodLabels = {
  BINANCE: 'Binance Pay',
  BANK: 'Bank Transfer',
  CASH: 'Cash',
  CRYPTO: 'Crypto',
  OTHER: 'Other'
};

const statusColors = {
  PENDING: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  APPROVED: 'bg-green-500/10 text-green-400 border border-green-500/20',
  REJECTED: 'bg-red-500/10 text-red-400 border border-red-500/20'
};

const statusLabels = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected'
};

interface TopUpListingProps {
  topUps: TopUpProof[];
}

export function TopUpListing({ topUps }: TopUpListingProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedTopUp, setSelectedTopUp] = useState<TopUpProof | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredRequests = topUps.filter((request) => {
    const matchesSearch =
      request.reference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      Number(request.amount).toString().includes(searchTerm);

    const matchesStatus =
      statusFilter === 'ALL' || request.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const sortedRequests = [...filteredRequests].sort((a, b) => {
    const dateA = new Date(a.createdAt).getTime();
    const dateB = new Date(b.createdAt).getTime();
    return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
  });

  const formatCurrency = (amount: any, currency: string) => {
    const numAmount = typeof amount === 'object' ? Number(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency === 'BDT' ? 'BDT' : 'USD'
    }).format(numAmount);
  };

  const handleViewDetails = (topUp: TopUpProof) => {
    setSelectedTopUp(topUp);
    setIsModalOpen(true);
  };

  return (
    <div className='space-y-3'>
      {/* Filters */}
      <div className='sticky top-[74px] rounded-xl bg-white/50 py-4 backdrop-blur-sm'>
        <div className='border-border space-y-1.5 rounded-lg border p-1 py-2 shadow'>
          <div className='flex items-center gap-2'>
            <div className='text-card-foreground text-sm font-medium'>
              Top-up Filters
            </div>
            <Search className='size-4' />
          </div>
          <div className='space-y-4'>
            {/* Status Filter */}
            <div className='flex flex-wrap gap-1.5'>
              <div className='space-y-2'>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className='max-h-8 gap-0.5 px-2 text-xs'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='ALL'>All Status</SelectItem>
                    <SelectItem value='PENDING'>Pending</SelectItem>
                    <SelectItem value='APPROVED'>Approved</SelectItem>
                    <SelectItem value='REJECTED'>Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Sort Button */}
              <div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                  }
                  className='p-2 text-xs'
                >
                  {sortOrder === 'asc' ? (
                    <SortAsc className='size-3' />
                  ) : (
                    <SortDesc className='size-3' />
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
        <div className='mt-2'>
          <Input
            placeholder='Search by reference...'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className='h-12 rounded-full px-4'
          />
        </div>

        <div className='text-card-foreground mt-1 text-sm font-medium'>
          Showing{' '}
          {sortedRequests.length > 0
            ? ` ${sortedRequests.length} requests`
            : 'No requests'}
        </div>
      </div>

      {/* Requests List */}
      <div className='space-y-3 overflow-hidden'>
        {sortedRequests.length === 0 ? (
          <div className='rounded-lg border bg-white py-8 text-center'>
            <Search className='mx-auto mb-2 h-8 w-8 text-gray-400' />
            <p className='text-sm text-gray-600'>No requests found</p>
          </div>
        ) : (
          sortedRequests.map((request) => (
            <div key={request.id} className='border-border border-b px-4 pb-1'>
              <div className='space-y-3'>
                <div className='flex items-start justify-between'>
                  <div className=''>
                    <div className='flex items-center gap-2'>
                      <h3 className='text-sm font-semibold'>
                        {methodLabels[request.method]}
                      </h3>
                      <span
                        className={` ${statusColors[request.status]} rounded-full p-1 text-[8px] font-medium`}
                      >
                        {statusLabels[request.status]}
                      </span>
                    </div>
                    <p className='flex items-center gap-1 text-xs text-gray-900'>
                      <span>Ref: {request.reference}</span>
                    </p>
                    <span className='rounded-full text-[10px] text-gray-900'>
                      Method: {request.method}
                    </span>
                  </div>
                  <div className='text-right'>
                    <p className='text-sm font-medium text-blue-600'>
                      {formatCurrency(request.amount, request.currency)}
                    </p>
                    <p className='text-muted-foreground text-xs'>
                      {format(request.createdAt, 'hh:mma dd, MMMM, yyyy')}
                    </p>
                    <div className='mt-2 flex flex-wrap justify-end gap-2'>
                      <Button
                        onClick={() => handleViewDetails(request)}
                        variant='outline'
                        size='sm'
                        className='size-5 rounded-full p-1 hover:bg-blue-50'
                        title='View Request Details'
                      >
                        <Eye className='size-3' />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Details Modal */}
      {selectedTopUp && (
        <TopUpDetailsModal
          isOpen={isModalOpen}
          onOpenChange={setIsModalOpen}
          topUp={selectedTopUp}
        />
      )}
    </div>
  );
}
