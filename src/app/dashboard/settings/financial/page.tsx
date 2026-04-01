'use client';

import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import {
  deletePaymentID,
  getPaymentIDs,
  togglePaymentIDActive
} from '@/lib/actions/pay.id.actions';
import { type PaymentID } from '@prisma/client';
import { Loader2, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PaymentCard } from './_components/payment-card';
import { PaymentForm } from './_components/payment-form';

const FinancialSettingsPage = () => {
  const [paymentIds, setPaymentIds] = useState<PaymentID[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentID | null>(null);
  const [deletingPayment, setDeletingPayment] = useState<PaymentID | null>(
    null
  );
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchPaymentIds = async () => {
    try {
      setLoading(true);
      const result = await getPaymentIDs();

      if (result.success && result.data) {
        setPaymentIds(result.data);
      } else {
        toast.error(result.error || 'Failed to fetch payment IDs');
      }
    } catch (error) {
      console.error('Error fetching payment IDs:', error);
      toast.error('Failed to fetch payment IDs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentIds();
  }, []);

  const handleCreate = () => {
    setEditingPayment(null);
    setIsFormOpen(true);
  };

  const handleEdit = (payment: PaymentID) => {
    setEditingPayment(payment);
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingPayment) return;

    try {
      setDeleteLoading(true);
      const result = await deletePaymentID(deletingPayment.id);

      if (result.success) {
        toast.success('Payment ID deleted successfully');
        setDeletingPayment(null);
        fetchPaymentIds();
      } else {
        throw new Error(result.error || 'Failed to delete payment ID');
      }
    } catch (error) {
      console.error('Error deleting payment ID:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to delete payment ID'
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleToggleActive = async (payment: PaymentID) => {
    try {
      const result = await togglePaymentIDActive(payment.id);

      if (result.success && result.data) {
        toast.success(
          result.data.isActive
            ? 'Payment ID activated successfully'
            : 'Payment ID deactivated successfully'
        );
        fetchPaymentIds();
      } else {
        throw new Error(result.error || 'Failed to toggle active status');
      }
    } catch (error) {
      console.error('Error toggling active status:', error);
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to toggle active status'
      );
    }
  };

  const handleFormSuccess = () => {
    fetchPaymentIds();
  };

  if (loading) {
    return (
      <div className='flex h-64 items-center justify-center'>
        <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
      </div>
    );
  }

  return (
    <div className='relative h-full space-y-6'>
      {/* Header */}

      {/* Payment Cards Grid */}
      {paymentIds.length === 0 ? (
        <div className='flex h-64 flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700'>
          <p className='mb-2 text-lg font-semibold text-gray-600 dark:text-gray-400'>
            No payment methods found
          </p>
          <p className='mb-4 text-sm text-gray-500 dark:text-gray-500'>
            Get started by adding your first payment method
          </p>
          <Button onClick={handleCreate} variant='outline'>
            <Plus className='mr-2 h-4 w-4' />
            Create Payment Method
          </Button>
        </div>
      ) : (
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {paymentIds.map((payment) => (
            <PaymentCard
              key={payment.id}
              id={payment.id}
              name={payment.name}
              description={payment.description}
              network={payment.network}
              walletAddress={payment.walletAddress}
              qrCode={payment.qrCode}
              currency={payment.currency}
              benefits={payment.benefits}
              instructions={payment.instructions}
              isActive={payment.isActive}
              onEdit={() => handleEdit(payment)}
              onDelete={() => setDeletingPayment(payment)}
              onToggleActive={() => handleToggleActive(payment)}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Form Modal */}
      <PaymentForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingPayment(null);
        }}
        onSuccess={handleFormSuccess}
        initialData={
          editingPayment
            ? {
                id: editingPayment.id,
                name: editingPayment.name,
                description: editingPayment.description || '',
                network: editingPayment.network || '',
                walletAddress: editingPayment.walletAddress,
                qrCode: editingPayment.qrCode || '',
                currency: editingPayment.currency,
                benefits: editingPayment.benefits,
                instructions: editingPayment.instructions,
                isActive: editingPayment.isActive
              }
            : null
        }
      />

      {/* Delete Confirmation Modal */}
      <AlertModal
        isOpen={!!deletingPayment}
        onClose={() => setDeletingPayment(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title='Delete Payment Method'
        description={`Are you sure you want to delete "${deletingPayment?.name}"? This action cannot be undone.`}
      />

      <Button
        onClick={handleCreate}
        variant='outline'
        size='icon'
        className='fixed right-7 bottom-4 bg-green-700 text-white hover:bg-green-800 hover:text-white active:scale-95'
      >
        <Plus className='size-4' />
      </Button>
    </div>
  );
};

export default FinancialSettingsPage;
