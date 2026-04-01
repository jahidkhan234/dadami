import { Percent, Users } from 'lucide-react';

interface QuickStartProps {
  referralCount: number;
  commissionPercentage: number;
  activeCount: number;
}

const QuickStart = ({
  referralCount,
  commissionPercentage,
  activeCount
}: QuickStartProps) => {
  return (
    <div className='grid grid-cols-3 gap-3'>
      <div className='bg-card flex flex-col items-center rounded-xl p-3 shadow-sm'>
        <Users className='text-primary mb-1 h-4 w-4' />
        <p className='text-card-foreground font-sans text-lg font-bold'>
          {referralCount}
        </p>
        <p className='text-muted-foreground font-sans text-[10px]'>Referrals</p>
      </div>
      <div className='bg-card flex flex-col items-center rounded-xl p-3 shadow-sm'>
        <Percent className='mb-1 h-4 w-4 text-emerald-600' />
        <p className='text-card-foreground font-sans text-lg font-bold'>
          {commissionPercentage}%
        </p>
        <p className='text-muted-foreground font-sans text-[10px]'>
          Commission
        </p>
      </div>
      <div className='bg-card flex flex-col items-center rounded-xl p-3 shadow-sm'>
        <Users className='mb-1 h-4 w-4 text-amber-600' />
        <p className='text-card-foreground font-sans text-lg font-bold'>
          {activeCount}
        </p>
        <p className='text-muted-foreground font-sans text-[10px]'>Active</p>
      </div>
    </div>
  );
};

export default QuickStart;
