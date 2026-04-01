import Link from 'next/link';
import { FaMoneyBillTransfer } from 'react-icons/fa6';
import { GiTakeMyMoney } from 'react-icons/gi';
import { ImBell, ImProfile } from 'react-icons/im';
import { LiaApplePay } from 'react-icons/lia';
import { MdSettingsSuggest } from 'react-icons/md';
import { PiHandDepositThin, PiHandWithdrawThin } from 'react-icons/pi';
import { RiFileList3Fill } from 'react-icons/ri';

// Define custom colors per quick action
const ICON_COLORS: Record<string, string> = {
  Deposits: 'text-blue-600 bg-blue-100',
  Withdrawals: 'text-red-600 bg-red-100',
  Topups: 'text-yellow-600 bg-yellow-100',
  Transactions: 'text-green-600 bg-green-100',
  'Topup History': 'text-indigo-600 bg-indigo-100',
  Notifications: 'text-orange-600 bg-orange-100',
  Profile: 'text-gray-700 bg-gray-100',
  Settings: 'text-purple-600 bg-purple-100',
  'Payout Accounts': 'text-purple-600 bg-purple-100'
};

const QuickActions = () => {
  // const { isActive } = useAgentStatus();
  const allItems = [
    {
      name: 'Deposits',
      href: '/agent/deposits',
      icon: PiHandWithdrawThin,
      restricted: true
    },
    {
      name: 'Withdrawals',
      href: '/agent/withdrawals',
      icon: PiHandDepositThin,
      restricted: true
    },
    {
      name: 'Topups',
      href: '/agent/topup',
      icon: GiTakeMyMoney,
      restricted: true
    },
    {
      name: 'Transactions',
      href: '/agent/transactions',
      icon: FaMoneyBillTransfer
    },
    {
      name: 'Topup History',
      href: '/agent/topup-history',
      icon: RiFileList3Fill
    },
    { name: 'Notifications', href: '/agent/notifications', icon: ImBell },
    { name: 'Profile', href: '/agent/profile', icon: ImProfile },
    { name: 'Settings', href: '/agent/settings', icon: MdSettingsSuggest },
    {
      name: 'Payout Accounts',
      href: '/agent/payout-number',
      icon: LiaApplePay
    }
  ];

  return (
    <div>
      <div className='grid grid-cols-4 gap-3'>
        {allItems.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className='flex w-full flex-col items-center justify-center p-2 active:scale-95'
          >
            <span
              className={`mb-1 flex size-12 items-center justify-center rounded-full ${ICON_COLORS[item.name]}`}
            >
              <item.icon
                className={`size-7 ${ICON_COLORS[item.name].split(' ')[0]}`}
              />
            </span>
            <span className='text-center text-xs font-medium'>{item.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;
