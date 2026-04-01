export function WithdrawalFiltersSkeleton() {
  return (
    <div className='animate-pulse space-y-2 px-3 py-2'>
      <div className='bg-muted h-10 rounded-lg' />
      <div className='flex gap-2'>
        <div className='bg-muted h-9 flex-1 rounded-lg' />
        <div className='bg-muted h-9 flex-1 rounded-lg' />
      </div>
    </div>
  );
}

export function WithdrawalListSkeleton() {
  return (
    <div className='space-y-2 px-3 py-4'>
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className='border-border bg-card animate-pulse rounded-lg border p-3'
        >
          <div className='mb-3 flex items-start justify-between'>
            <div className='flex flex-1 items-center gap-2'>
              <div className='bg-muted h-10 w-10 rounded-full' />
              <div className='flex-1'>
                <div className='bg-muted mb-1 h-4 w-24 rounded' />
                <div className='bg-muted h-3 w-32 rounded' />
              </div>
            </div>
            <div className='bg-muted h-5 w-16 rounded' />
          </div>
          <div className='bg-muted mb-2 h-4 w-20 rounded' />
          <div className='flex gap-2'>
            <div className='bg-muted h-8 flex-1 rounded' />
            <div className='bg-muted h-8 flex-1 rounded' />
          </div>
        </div>
      ))}
    </div>
  );
}

export function WithdrawalStatCardsSkeleton() {
  return (
    <div className='grid grid-cols-3 gap-2 py-2'>
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className='border-border bg-card animate-pulse rounded-lg border p-3'
        >
          <div className='bg-muted mb-2 h-4 w-12 rounded' />
          <div className='bg-muted mb-1 h-6 w-16 rounded' />
          <div className='bg-muted h-3 w-14 rounded' />
        </div>
      ))}
    </div>
  );
}
