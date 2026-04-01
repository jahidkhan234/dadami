'use client';

import {
  agentDepositToUser,
  searchUserForDeposit
} from '@/lib/actions/agent.actions';
import { Channel } from '@prisma/client';
import { useState } from 'react';
import { toast } from 'sonner';
import DepositFormStep from './deposit-form-step';
import SearchForm from './search-form';
import UserSearchResult from './user-search-result';

// Types
interface UserData {
  id: string;
  name: string;
  username: string;
  email: string;
  phone: string | null;
  profileImage: string | null;
  isActive: boolean;
  wallet: {
    balance: number;
    status: string;
    currency: string;
  } | null;
}

interface DepositFormData {
  amount: string;
  method: Channel;
  reference: string;
  description: string;
}

export default function DepositForm() {
  // State management
  const [step, setStep] = useState<'search' | 'deposit'>('search');
  const [isSearching, setIsSearching] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Search functionality
  const handleSearch = async (searchTerm: string) => {
    setIsSearching(true);
    setSearchPerformed(true);

    try {
      const result = await searchUserForDeposit(searchTerm);

      if (result.success && result.user) {
        setUserData(result.user);
        toast.success('User found successfully');
      } else {
        setUserData(null);
        toast.error(result.message || 'User not found');
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search for user');
      setUserData(null);
    } finally {
      setIsSearching(false);
    }
  };

  // Form reset functionality
  const resetSearch = () => {
    setUserData(null);
    setSearchPerformed(false);
    setStep('search');
  };

  const proceedToDeposit = () => {
    setStep('deposit');
  };

  // Deposit submission
  const handleDepositSubmit = async (depositData: DepositFormData) => {
    if (
      !depositData.amount ||
      !depositData.method ||
      !depositData.reference ||
      !userData
    ) {
      toast.error('Please fill in all required fields');
      return;
    }

    const amount = parseFloat(depositData.amount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setIsProcessing(true);

    try {
      const result = await agentDepositToUser({
        userId: userData.id,
        amount,
        method: depositData.method as Channel,
        reference: depositData.reference,
        description: depositData.description
      });
      console.log({ result });

      if (result.success) {
        toast.success('Deposit processed successfully!');
        resetSearch();
      } else {
        toast.error(
          'error' in result ? result.error : 'Deposit processing failed'
        );
      }
    } catch (error) {
      console.error('Deposit error:', error);
      toast.error('An error occurred while processing the deposit');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className='space-y-6'>
      {step === 'search' ? (
        <>
          <SearchForm
            onSearch={handleSearch}
            isSearching={isSearching}
            onReset={resetSearch}
            searchPerformed={searchPerformed}
          />

          {searchPerformed && (
            <UserSearchResult
              isSearching={isSearching}
              userData={userData}
              onProceedToDeposit={proceedToDeposit}
            />
          )}
        </>
      ) : (
        <DepositFormStep
          onBack={() => setStep('search')}
          onSubmit={handleDepositSubmit}
          isProcessing={isProcessing}
        />
      )}
    </div>
  );
}
