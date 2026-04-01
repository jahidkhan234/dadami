import { cn } from '@/lib/utils';
import * as React from 'react';

export interface AmountInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  currency?: string;
  balance?: number;
  error?: boolean;
}

const AmountInput = React.forwardRef<HTMLInputElement, AmountInputProps>(
  ({ className, currency = '৳', balance, error, ...props }, ref) => {
    return (
      <div className='relative'>
        {/* Currency Symbol */}
        <div className='absolute top-1/2 left-4 z-10 -translate-y-1/2'>
          <span className='text-2xl font-semibold text-white/60'>
            {currency}
          </span>
        </div>

        {/* Amount Input */}
        <input
          type='number'
          inputMode='numeric'
          pattern='[0-9]*'
          min='0'
          max={balance}
          ref={ref}
          onKeyDown={(e) => {
            // Allow: backspace, delete, tab, escape, enter
            if (
              [8, 9, 27, 13, 46].indexOf(e.keyCode) !== -1 ||
              // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
              (e.keyCode === 65 && e.ctrlKey === true) ||
              (e.keyCode === 67 && e.ctrlKey === true) ||
              (e.keyCode === 86 && e.ctrlKey === true) ||
              (e.keyCode === 88 && e.ctrlKey === true) ||
              // Allow: home, end, left, right
              (e.keyCode >= 35 && e.keyCode <= 39)
            ) {
              return;
            }
            // Ensure that it is a number and stop the keypress
            if (
              (e.shiftKey || e.keyCode < 48 || e.keyCode > 57) &&
              (e.keyCode < 96 || e.keyCode > 105)
            ) {
              e.preventDefault();
            }
          }}
          onInput={(e) => {
            // Remove any non-numeric characters
            const target = e.target as HTMLInputElement;
            target.value = target.value.replace(/[^0-9]/g, '');
          }}
          className={cn(
            // Remove spinner buttons and basic styling
            'h-16 w-full border-b-2 backdrop-blur-sm',
            'text-center text-3xl font-bold text-white placeholder:text-white/40',
            'focus:border-white/30 focus:ring-0 focus:outline-none',
            'transition-all duration-200',
            // Remove number input spinners
            '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
            // Error state
            error ? 'border-red-500 bg-red-500/10' : 'border-white/10',
            // Hover and focus states
            //   'hover:border-white/20 hover:bg-white/10',
            //   'focus:border-white/40 focus:bg-white/10',
            className
          )}
          {...props}
        />

        {/* Balance Display */}
        {balance && (
          <div className='absolute top-1/2 right-4 -translate-y-1/2'>
            <span className='text-sm text-white/50'>
              Max: {currency}
              {balance.toLocaleString()}
            </span>
          </div>
        )}
      </div>
    );
  }
);
AmountInput.displayName = 'AmountInput';

export { AmountInput };
