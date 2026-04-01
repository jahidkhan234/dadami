// 'use client';

// import { LiaUserCheckSolid, LiaUserFriendsSolid } from 'react-icons/lia';
// import { TbClockDollar } from 'react-icons/tb';

// interface StatsCardProps {
//   totalReferrals: number;
//   pendingReferrals: number;
//   activeReferrals: number;
// }

// // Mobile-first, custom "Lucky Glass" (gradient glassmorphism) card design, no shadcn UI:
// export function StatsCard({
//   totalReferrals,
//   pendingReferrals,
//   activeReferrals
// }: StatsCardProps) {
//   return (
//     <div className='grid grid-cols-3 gap-2 pt-1'>
//       {/* Total Referrals */}
//       <div
//         className='relative flex min-w-0 flex-col justify-between overflow-hidden rounded-md border-2 border-green-300/30 bg-gradient-to-br from-[#23d573cc] via-[#054e34dd] to-[#0B3F23dd] shadow-lg backdrop-blur-xl before:absolute before:top-0 before:left-0 before:h-full before:w-full before:bg-gradient-to-br before:from-white/10 before:to-transparent'
//         style={{ minHeight: 90 }}
//       >
//         <div className='relative z-10 flex h-full flex-col justify-between p-3'>
//           <div className=''>
//             <div>
//               <LiaUserFriendsSolid className='drop-shadow-glow h-7 w-7 text-green-100/80' />
//             </div>
//             <div className='mt-1 text-2xl font-extrabold text-white drop-shadow'>
//               {totalReferrals}
//               <span className='text-xs font-semibold text-green-100/80'>
//                 Total
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//       {/* Pending Referrals */}
//       <div
//         className='relative flex min-w-0 flex-col justify-between overflow-hidden rounded-md border-2 border-yellow-300/30 bg-gradient-to-br from-[#f6c042cc] via-[#797773dd] to-[#56420add] shadow-lg backdrop-blur-xl before:absolute before:top-0 before:left-0 before:h-full before:w-full before:bg-gradient-to-br before:from-white/10 before:to-transparent'
//         style={{ minHeight: 90 }}
//       >
//         <div className='relative z-10 flex h-full flex-col justify-between p-3'>
//           <div className=''>
//             <div>
//               <TbClockDollar className='drop-shadow-glow h-7 w-7 text-yellow-100/80' />
//             </div>
//             <div className='mt-1 text-2xl font-extrabold text-white drop-shadow'>
//               {pendingReferrals}{' '}
//               <span className='text-xs font-semibold text-yellow-100/80'>
//                 Pending
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//       {/* Active Referrals */}
//       <div
//         className='relative flex min-w-0 flex-col justify-between overflow-hidden rounded-md border-2 border-emerald-300/30 bg-gradient-to-br from-[#61ffc7cc] via-[#1ede7ddc] to-[#076555cc] shadow-lg backdrop-blur-xl before:absolute before:top-0 before:left-0 before:h-full before:w-full before:bg-gradient-to-br before:from-white/10 before:to-transparent'
//         style={{ minHeight: 90 }}
//       >
//         <div className='relative z-10 flex h-full flex-col justify-between p-3'>
//           <div>
//             <div className=''>
//               <LiaUserCheckSolid className='drop-shadow-glow h-7 w-7 text-emerald-100/80' />
//             </div>
//             <div className='mt-1 text-2xl font-extrabold text-white drop-shadow'>
//               {activeReferrals}
//               <span className='text-xs font-semibold text-emerald-100/80'>
//                 Active
//               </span>
//             </div>
//           </div>
//         </div>
//       </div>
//       <style jsx global>{`
//         .drop-shadow-glow {
//           filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.3));
//         }
//       `}</style>
//     </div>
//   );
// }
