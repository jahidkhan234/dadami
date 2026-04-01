export default function LoadingState() {
  return (
    <div className='flex items-center justify-center py-12'>
      <div className='flex items-center gap-3'>
        <div className='h-6 w-6 animate-spin rounded-full border-2 border-[#6FFF8A] border-t-transparent'></div>
        <span className='text-gray-400'>Loading transactions...</span>
      </div>
    </div>
  );
}
