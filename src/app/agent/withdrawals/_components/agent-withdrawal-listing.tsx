'use client';

import { AlertModal } from '@/components/modal/alert-modal';
import { agentDeclineWithdrawal } from '@/lib/actions/agent.actions';
import { useState } from 'react';
import { toast } from 'sonner';
import { AcceptWithdrawalModal } from './modals/accept-withdrawal-modal';
import { ViewDetailsModal } from './modals/view-details-modal';
import { WithdrawalCard } from './withdrawal-card';
import { WithdrawalFilters } from './withdrawal-filters';

type WithdrawalStatus =
  | 'PENDING'
  | 'ASSIGNED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'RESOLVED'
  | 'CANCELLED'
  | 'FAILED';
type WithdrawalChannel =
  | 'BKASH'
  | 'NAGAD'
  | 'ROCKET'
  | 'UPAY'
  | 'BANK'
  | 'BINANCE'
  | 'CRYPTO';

interface WithdrawalListingProps {
  withdrawals: any[];
}

export default function AgentWithdrawalListing({
  withdrawals
}: WithdrawalListingProps) {
  const [selectedStatus, setSelectedStatus] = useState<
    WithdrawalStatus | 'ALL'
  >('ALL');
  const [selectedChannel, setSelectedChannel] = useState<
    WithdrawalChannel | 'ALL'
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null);
  const [isAcceptModalOpen, setIsAcceptModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isDeclineModalOpen, setIsDeclineModalOpen] = useState(false);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isDeclining, setIsDeclining] = useState(false);

  const filteredWithdrawals = withdrawals.filter((withdrawal) => {
    const statusMatch =
      selectedStatus === 'ALL' || withdrawal.status === selectedStatus;
    const channelMatch =
      selectedChannel === 'ALL' || withdrawal.channel === selectedChannel;
    const searchMatch =
      withdrawal.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      withdrawal.user.phone.includes(searchQuery) ||
      withdrawal.userAccountNumber.includes(searchQuery);

    return statusMatch && channelMatch && searchMatch;
  });

  const handleAccept = (withdrawal: any) => {
    setSelectedWithdrawal(withdrawal);
    setIsAcceptModalOpen(true);
  };

  const handleViewDetails = (withdrawal: any) => {
    setSelectedWithdrawal(withdrawal);
    setIsDetailsModalOpen(true);
  };

  const handleDecline = (withdrawal: any) => {
    setSelectedWithdrawal(withdrawal);
    setIsDeclineModalOpen(true);
  };

  const onConfirmDecline = async () => {
    if (!selectedWithdrawal) return;

    setIsDeclining(true);
    try {
      const result = await agentDeclineWithdrawal(
        selectedWithdrawal.id,
        'Declined by agent via withdrawal panel'
      );

      // console.log('result------>', { result });

      if (result.success) {
        toast.success('Withdrawal declined successfully');
        setIsDeclineModalOpen(false);
        setSelectedWithdrawal(null);

        // Refresh the page to update the withdrawal list
        window.location.reload();
      } else {
        toast.error(
          'error' in result ? result.error : 'Failed to decline withdrawal'
        );
      }
    } catch (error) {
      toast.error('Failed to decline withdrawal');
    } finally {
      setIsDeclining(false);
    }
  };

  return (
    <>
      <div className='px-3 py-2'>
        <WithdrawalFilters
          selectedStatus={selectedStatus}
          selectedChannel={selectedChannel}
          searchQuery={searchQuery}
          onStatusChange={setSelectedStatus}
          onChannelChange={setSelectedChannel}
          onSearchChange={setSearchQuery}
          isOpen={isFiltersOpen}
          onOpenChange={setIsFiltersOpen}
        />
      </div>

      <div className='space-y-2 pb-4'>
        {filteredWithdrawals.length > 0 ? (
          filteredWithdrawals.map((withdrawal) => (
            <WithdrawalCard
              key={withdrawal.id}
              withdrawal={withdrawal}
              onAccept={() => handleAccept(withdrawal)}
              onViewDetails={() => handleViewDetails(withdrawal)}
              decline={() => handleDecline(withdrawal)}
            />
          ))
        ) : (
          <div className='border-border bg-card mt-6 rounded-lg border p-4 text-center'>
            <p className='text-muted-foreground text-sm'>
              No withdrawals found
            </p>
          </div>
        )}
      </div>

      {/* Modals */}
      {selectedWithdrawal && (
        <>
          <AcceptWithdrawalModal
            isOpen={isAcceptModalOpen}
            onOpenChange={setIsAcceptModalOpen}
            withdrawal={selectedWithdrawal}
          />
          <ViewDetailsModal
            isOpen={isDetailsModalOpen}
            onOpenChange={setIsDetailsModalOpen}
            withdrawal={selectedWithdrawal}
          />
        </>
      )}

      {/* Decline Confirmation Modal */}
      <AlertModal
        isOpen={isDeclineModalOpen}
        onClose={() => setIsDeclineModalOpen(false)}
        onConfirm={onConfirmDecline}
        loading={isDeclining}
        title='Decline Withdrawal'
        description='Are you sure you want to decline this withdrawal? This action cannot be undone and the user will be notified.'
      />
    </>
  );
}
