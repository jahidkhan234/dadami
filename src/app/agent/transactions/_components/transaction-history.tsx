'use client';

import { getAgentTransactions } from '@/lib/actions/agent.actions';
import { TransactionStatus, TransactionType } from '@prisma/client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import TransactionFilters from './transaction-filters';
import TransactionList from './transaction-list';

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [channelFilter, setChannelFilter] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    fetchTransactions();
  }, [
    currentPage,
    typeFilter,
    statusFilter,
    channelFilter,
    searchTerm,
    pageSize
  ]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const result = await getAgentTransactions({
        page: currentPage,
        limit: pageSize,
        type:
          typeFilter !== 'ALL' ? (typeFilter as TransactionType) : undefined,
        status:
          statusFilter !== 'ALL'
            ? (statusFilter as TransactionStatus)
            : undefined,
        search: searchTerm || undefined
      });

      if (result.success && result.transactions) {
        setTransactions(result.transactions);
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

  const handleSearch = () => {
    setCurrentPage(1);
    fetchTransactions();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setTypeFilter('ALL');
    setChannelFilter('ALL');
    setSelectedDate(undefined);
    setCurrentPage(1);
    fetchTransactions();
  };

  return (
    <div className='space-y-2'>
      {/* Filters */}
      <TransactionFilters
        onRefresh={fetchTransactions}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        channelFilter={channelFilter}
        setChannelFilter={setChannelFilter}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        isCalendarOpen={isCalendarOpen}
        setIsCalendarOpen={setIsCalendarOpen}
        loading={loading}
        onSearch={handleSearch}
        onClearFilters={clearFilters}
        totalItems={totalItems}
      />
      {/* Transactions List */}
      <TransactionList
        transactions={transactions}
        loading={loading}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        pageSize={pageSize}
        setPageSize={setPageSize}
      />
    </div>
  );
}
