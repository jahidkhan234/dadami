'use client';

import { Button } from '@/components/ui/button';
import { copyToClipboard } from '@/lib/copy';
import { cn } from '@/lib/utils';
import { CheckCircleIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';

type CopyButtonProps = {
  value: string;
  successMessage: string;
  className?: string;
};

const CopyButton = ({ value, successMessage, className }: CopyButtonProps) => {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    await copyToClipboard(value, successMessage);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  return (
    <Button
      variant='outline'
      size='sm'
      onClick={handleCopy}
      className={cn(
        'flex h-7 w-7 items-center justify-center rounded-xl border-white/10 bg-white/5 p-0 text-white/70 hover:bg-white/10',
        className
      )}
    >
      {isCopied ? (
        <CheckCircleIcon className='size-3' />
      ) : (
        <CopyIcon className='size-3' />
      )}
    </Button>
  );
};

export default CopyButton;
