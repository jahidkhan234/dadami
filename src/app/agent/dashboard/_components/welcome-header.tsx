import { Badge } from '@/components/ui/badge';
import { getMyProfile } from '@/lib/actions/user.actions';
import { WalletStatus } from '@prisma/client';
import React from 'react';
import { IoWallet } from 'react-icons/io5';

const WelcomeHeader: React.FC = async () => {
  const { user } = await getMyProfile();

  const { principalBalance, currency, status } = user?.agentProfile
    ?.agentWallet || {
    principalBalance: 0,
    currency: 'BDT',
    status: WalletStatus.ACTIVE
  };

  const getKYCStatusColor = (kycStatus: string) => {
    switch (kycStatus) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    // <div className='relative mx-auto w-full max-w-lg rounded-2xl border border-blue-300 bg-gradient-to-br from-blue-400 via-indigo-500 to-purple-700 p-6 text-white shadow-xl shadow-blue-400/30'></div>
    <div className='relative w-full max-w-lg rounded-2xl border border-yellow-300 bg-gradient-to-br from-yellow-300 via-yellow-500 to-yellow-700 p-6 text-yellow-950 shadow-xl shadow-yellow-300/30'>
      {/* Top Row */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <IoWallet className='size-6 text-gray-950' />
          <p className='text-sm font-semibold tracking-wide uppercase'>
            Agent Wallet
          </p>
        </div>
        <Badge
          className={`${
            status === WalletStatus.ACTIVE
              ? 'bg-green-500 text-white'
              : status === WalletStatus.FROZEN
                ? 'bg-red-500 text-white'
                : status === WalletStatus.CLOSED
                  ? 'bg-gray-400 text-white'
                  : status === WalletStatus.SUSPENDED
                    ? 'bg-yellow-400 text-gray-800'
                    : 'bg-gray-500 text-white'
          } text-xs`}
        >
          {status}
        </Badge>
      </div>

      {/* Balance Section */}
      <div className='mt-3'>
        <p className='text-xs text-yellow-950'>Available Balance</p>
        <h2 className='text-3xl font-bold tracking-wide'>
          {Number(principalBalance || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
          })}
          <span className='text-sm text-yellow-950'> {currency}</span>
        </h2>
      </div>

      {/* Divider Line */}
      <div className='my-2 h-[1px] w-full bg-white' />

      {/* Bottom Row */}
      <div className='flex items-end justify-between'>
        <div>
          <p className='text-xs text-blue-100 uppercase'>Agent Name</p>
          <p className='text-lg font-medium'>{user?.name}</p>

          <div className='mt-1 flex items-center gap-2'>
            <Badge variant={user?.isActive ? 'default' : 'secondary'}>
              {user?.isActive ? 'Active' : 'Inactive'}
            </Badge>
            <Badge
              variant='outline'
              className={getKYCStatusColor(
                user?.agentProfile?.kycStatus || 'PENDING'
              )}
            >
              KYC: {user?.agentProfile?.kycStatus || 'PENDING'}
            </Badge>
          </div>
        </div>

        <div className='text-right'>
          <p className='text-xs text-blue-100'>Agent ID</p>
          <p className='font-mono text-sm font-semibold'>{user?.username}</p>
        </div>
      </div>

      {/* Decorative Gradient Glow */}
      <div className='absolute inset-0 -z-10 rounded-2xl bg-gradient-to-br from-blue-700/40 via-indigo-600/40 to-blue-500/30 blur-xl' />
    </div>
  );
};

export default WelcomeHeader;
