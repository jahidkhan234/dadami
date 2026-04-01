// 'use client';

// import { Badge } from '@/components/ui/badge';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Input } from '@/components/ui/input';
// import { AffiliateBottomNav } from '../../_components/affiliate-bottom-nav';
// import { AffiliateHeader } from '../../_components/affiliate-header';
// import { AffiliateStatsCards } from '../../_components/affiliate-stats-cards';
// import { Search } from 'lucide-react';
// import { useState, useMemo } from 'react';

// type AffiliateUsersClientProps = {
//   referrals: Array<{
//     id: string;
//     registeredAt: string;
//     totalBetLoss: number;
//     totalCommissionEarned: number;
//     referredUser: {
//       id: string;
//       name: string;
//       username: string;
//       isActive: boolean;
//       createdAt: string;
//       balance: number;
//     };
//   }>;
//   marketer: {
//     userName: string | null;
//     userImage: string | null;
//     status: string;
//   };
//   wallet: {
//     balance: number;
//     totalEarned: number;
//   };
// };

// export function AffiliateUsersClient({
//   referrals,
//   marketer,
//   wallet
// }: AffiliateUsersClientProps) {
//   const [searchQuery, setSearchQuery] = useState('');

//   const filteredReferrals = useMemo(() => {
//     if (!searchQuery.trim()) return referrals;
//     const q = searchQuery.toLowerCase();
//     return referrals.filter(
//       (r) =>
//         r.referredUser.name?.toLowerCase().includes(q) ||
//         r.referredUser.username?.toLowerCase().includes(q)
//     );
//   }, [referrals, searchQuery]);

//   return (
//     <div className='space-y-4 pb-20 md:pb-4'>
//       <AffiliateHeader
//         userName={marketer.userName}
//         userImage={marketer.userImage}
//         status={marketer.status}
//       />

//       <AffiliateStatsCards wallet={wallet} referralsCount={referrals.length} />
//       <Card>
//         <CardHeader>
//           <CardTitle className='text-sm'>
//             Referred Users{' '}
//             <span className='text-muted-foreground'>({referrals.length})</span>
//           </CardTitle>
//         </CardHeader>
//         <CardContent className='space-y-3'>
//           <div className='relative'>
//             <Search className='text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2' />
//             <Input
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               placeholder='Search by name or username...'
//               className='pl-9'
//             />
//           </div>
//           {filteredReferrals.length === 0 ? (
//             <div className='text-muted-foreground py-8 text-center text-sm'>
//               {searchQuery
//                 ? 'No users found matching your search.'
//                 : 'No referrals yet.'}
//             </div>
//           ) : (
//             <div className='space-y-2'>
//               {filteredReferrals.map((r) => (
//                 <div key={r.id} className='rounded-md border p-3'>
//                   <div className='flex items-start justify-between gap-3'>
//                     <div className='min-w-0 flex-1'>
//                       <div className='font-medium'>
//                         {r.referredUser.name} (@{r.referredUser.username})
//                       </div>
//                       <div className='text-muted-foreground text-xs'>
//                         Registered:{' '}
//                         {new Date(r.registeredAt).toLocaleDateString()}
//                       </div>
//                     </div>
//                     <Badge
//                       variant={
//                         r.referredUser.isActive ? 'default' : 'secondary'
//                       }
//                     >
//                       {r.referredUser.isActive ? 'Active' : 'Inactive'}
//                     </Badge>
//                   </div>
//                   <div className='mt-2 grid grid-cols-2 gap-2 text-sm'>
//                     <div>
//                       <div className='text-muted-foreground text-xs'>
//                         User Balance
//                       </div>
//                       <div className='font-medium'>
//                         ৳{r.referredUser.balance.toLocaleString()}
//                       </div>
//                     </div>
//                     <div>
//                       <div className='text-muted-foreground text-xs'>
//                         Your Commission
//                       </div>
//                       <div className='font-medium text-green-600'>
//                         ৳{r.totalCommissionEarned.toLocaleString()}
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </CardContent>
//       </Card>
//       <AffiliateBottomNav />
//     </div>
//   );
// }

'use client';

import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { Calendar, DollarSign, Search, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';

type AffiliateUsersClientProps = {
  referrals: Array<{
    id: string;
    registeredAt: string;
    totalBetLoss: number;
    totalCommissionEarned: number;
    referredUser: {
      id: string;
      name: string;
      username: string;
      isActive: boolean;
      createdAt: string;
      balance: number;
    };
  }>;
};

export default function AffiliateUsersClient({
  referrals
}: AffiliateUsersClientProps) {
  const [search, setSearch] = useState('');

  const filteredReferrals = useMemo(() => {
    if (!search.trim()) return referrals;

    const searchLower = search.toLowerCase();
    return referrals.filter(
      (user) =>
        user.referredUser.name.toLowerCase().includes(searchLower) ||
        user.referredUser.username.toLowerCase().includes(searchLower)
    );
  }, [referrals, search]);

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-foreground font-sans text-xl font-bold'>
          Referred Users
        </h1>
        <Badge variant='secondary'>{referrals.length} total referrals</Badge>
      </div>

      <div className='relative'>
        <Search className='text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2' />
        <Input
          placeholder='Search by name or username...'
          className='pl-9 font-sans text-sm'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {search && (
        <div className='bg-muted/50 rounded-lg px-3 py-2'>
          <p className='text-muted-foreground font-sans text-xs'>
            Showing{' '}
            <span className='text-foreground font-semibold'>
              {filteredReferrals.length}
            </span>{' '}
            of{' '}
            <span className='text-foreground font-semibold'>
              {referrals.length}
            </span>{' '}
            users
          </p>
        </div>
      )}

      <div className='flex flex-col gap-3'>
        {filteredReferrals.map((user) => (
          <div
            key={user.id}
            className='bg-card hover:bg-accent/5 group border-border/50 rounded-xl border p-4 shadow-sm transition-all duration-200 hover:shadow-md'
          >
            <div className='flex items-start justify-between'>
              <div className='flex items-center gap-3'>
                <div className='bg-primary/10 text-primary ring-primary/20 flex h-10 w-10 items-center justify-center rounded-full font-sans text-base font-bold ring-2 transition-transform group-hover:scale-105'>
                  {user.referredUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className='text-card-foreground font-sans text-sm font-semibold'>
                    {user.referredUser.name}
                  </p>
                  <p className='text-muted-foreground font-sans text-xs'>
                    @{user.referredUser.username}
                  </p>
                </div>
              </div>
              <Badge
                variant='secondary'
                className={`font-sans text-[10px] font-medium ${
                  user.referredUser.isActive
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                    : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400'
                }`}
              >
                {user.referredUser.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>

            <div className='mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4'>
              <div className='rounded-lg bg-red-50/50 p-3 dark:bg-red-950/20'>
                <div className='mb-1 flex items-center gap-1'>
                  <TrendingUp className='h-3 w-3 text-red-600 dark:text-red-400' />
                  <p className='font-sans text-[10px] font-medium text-red-700 uppercase dark:text-red-400'>
                    Net Loss
                  </p>
                </div>
                <p className='font-sans text-sm font-bold text-red-600 dark:text-red-400'>
                  $
                  {user.totalBetLoss.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </p>
              </div>

              <div className='rounded-lg bg-emerald-50/50 p-3 dark:bg-emerald-950/20'>
                <div className='mb-1 flex items-center gap-1'>
                  <DollarSign className='h-3 w-3 text-emerald-600 dark:text-emerald-400' />
                  <p className='font-sans text-[10px] font-medium text-emerald-700 uppercase dark:text-emerald-400'>
                    Commission
                  </p>
                </div>
                <p className='font-sans text-sm font-bold text-emerald-600 dark:text-emerald-400'>
                  $
                  {user.totalCommissionEarned.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </p>
              </div>

              <div className='bg-muted/50 rounded-lg p-3'>
                <div className='mb-1 flex items-center gap-1'>
                  <DollarSign className='text-muted-foreground h-3 w-3' />
                  <p className='text-muted-foreground font-sans text-[10px] font-medium uppercase'>
                    Balance
                  </p>
                </div>
                <p className='text-card-foreground font-sans text-sm font-semibold'>
                  $
                  {user.referredUser.balance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </p>
              </div>

              <div className='bg-muted/50 rounded-lg p-3'>
                <div className='mb-1 flex items-center gap-1'>
                  <Calendar className='text-muted-foreground h-3 w-3' />
                  <p className='text-muted-foreground font-sans text-[10px] font-medium uppercase'>
                    Joined
                  </p>
                </div>
                <p className='text-card-foreground font-sans text-xs font-medium'>
                  {format(new Date(user.registeredAt), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>
          </div>
        ))}

        {filteredReferrals.length === 0 && (
          <div className='bg-card border-border rounded-xl border border-dashed py-12 text-center'>
            <Search className='text-muted-foreground mx-auto mb-3 h-10 w-10' />
            <p className='text-foreground font-sans text-sm font-medium'>
              {search ? 'No users found' : 'No referrals yet'}
            </p>
            <p className='text-muted-foreground mt-1 font-sans text-xs'>
              {search
                ? 'Try adjusting your search terms'
                : 'Start referring users to see them here'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
