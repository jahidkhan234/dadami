// import { prisma } from '@/lib/db';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Gift, History, Timer, Trophy } from 'lucide-react';

// const STATUS_MAP = {
//   active: 'Active',
//   completed: 'Completed',
//   expired: 'Expired',
//   cancelled: 'Cancelled'
// } as const;

// async function getStatusCount(status: string) {
//   return prisma.freespinCampaign.count({
//     where: {
//       status: status.toLowerCase()
//     }
//   });
// }

// export async function CampaignStatisticsCards() {
//   const now = new Date();

//   const [activeCount, completedCount, expiredCount, totalSpins] = await Promise.all([
//     getStatusCount('active'),
//     getStatusCount('completed'),
//     getStatusCount('expired'),
//     prisma.freespinCampaign.aggregate({
//       _sum: { quantity: true }
//     })
//   ]);

//   const stats = [
//     {
//       title: 'Active campaigns',
//       value: activeCount,
//       icon: Trophy,
//       helper: 'Currently distributing spins'
//     },
//     {
//       title: 'Completed campaigns',
//       value: completedCount,
//       icon: Gift,
//       helper: 'Finished with full utilisation'
//     },
//     {
//       title: 'Expired campaigns',
//       value: expiredCount,
//       icon: Timer,
//       helper: 'No longer accessible to players'
//     },
//     {
//       title: 'Total spins given',
//       value: totalSpins._sum.quantity ?? 0,
//       icon: History,
//       helper: 'All-time spins allocated'
//     }
//   ];

//   return (
//     <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
//       {stats.map((stat) => (
//         <Card key={stat.title} className='border-border/60 bg-card/80 backdrop-blur'>
//           <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
//             <CardTitle className='text-sm font-medium text-muted-foreground'>
//               {stat.title}
//             </CardTitle>
//             <stat.icon className='h-4 w-4 text-muted-foreground' />
//           </CardHeader>
//           <CardContent>
//             <div className='text-2xl font-bold'>{stat.value.toLocaleString()}</div>
//             <p className='text-muted-foreground text-xs'>{stat.helper}</p>
//           </CardContent>
//         </Card>
//       ))}
//     </div>
//   );
// }
