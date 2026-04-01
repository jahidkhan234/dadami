'use client';

import type { ReactNode } from 'react';
import { Check, X, AlertCircle, Info, Copy, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

type ToastType =
  | 'success'
  | 'error'
  | 'warning'
  | 'info'
  | 'copied'
  | 'retry'
  | 'loading';

interface ToastConfig {
  icon: ReactNode;
  iconBg: string;
  iconColor: string;
  gradient: string;
}

interface ToastProps {
  title: string;
  description?: string;
  type: ToastType;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const toastStyles: Record<ToastType, ToastConfig> = {
  success: {
    icon: <Check className='h-5 w-5' />,
    iconBg: 'bg-teal-500/20',
    iconColor: 'text-teal-400',
    gradient: 'bg-gradient-to-r from-[#0f201a] to-[#183528]'
  },
  error: {
    icon: <X className='h-5 w-5' />,
    iconBg: 'bg-rose-500/20',
    iconColor: 'text-rose-400',
    gradient: 'bg-gradient-to-r from-[#2a0f10] to-[#3d1a1c]'
  },
  warning: {
    icon: <AlertCircle className='h-5 w-5' />,
    iconBg: 'bg-amber-400/20',
    iconColor: 'text-amber-400',
    gradient: 'bg-gradient-to-r from-[#2a230f] to-[#3d311a]'
  },
  info: {
    icon: <Info className='h-5 w-5' />,
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400',
    gradient: 'bg-gradient-to-r from-[#0f1a2a] to-[#1a2e3d]'
  },
  copied: {
    icon: <Copy className='h-5 w-5' />,
    iconBg: 'bg-teal-500/20',
    iconColor: 'text-teal-400',
    gradient: 'bg-gradient-to-r from-[#0f201a] to-[#183528]'
  },
  retry: {
    icon: <RotateCcw className='h-5 w-5' />,
    iconBg: 'bg-teal-500/20',
    iconColor: 'text-teal-400',
    gradient: 'bg-gradient-to-r from-[#0f201a] to-[#183528]'
  },
  loading: {
    icon: (
      <div className='h-5 w-5 animate-spin rounded-full border-2 border-teal-400 border-t-transparent' />
    ),
    iconBg: 'bg-teal-500/20',
    iconColor: '',
    gradient: 'bg-gradient-to-r from-[#0f201a] to-[#183528]'
  }
};

const ToastCard = ({ title, description, type, action }: ToastProps) => {
  const config = toastStyles[type];

  return (
    <div className='w-full max-w-sm'>
      <div
        className={`rounded-xl border border-white/10 p-4 text-white shadow-md ${config.gradient}`}
      >
        <div className='flex items-start gap-3'>
          <div className={`flex-shrink-0 rounded-full p-2 ${config.iconBg}`}>
            <div className={config.iconColor}>{config.icon}</div>
          </div>

          <div className='flex-1'>
            <p className='text-sm font-semibold'>{title}</p>
            {description && (
              <p className='mt-1 text-xs text-gray-300'>{description}</p>
            )}
            {action && (
              <button
                onClick={action.onClick}
                className='mt-3 rounded bg-white/20 px-3 py-1.5 text-xs font-medium hover:bg-white/30'
              >
                {action.label}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Custom Toast API
export const customToast = {
  show: (
    type: ToastType,
    title: string,
    description?: string,
    action?: ToastProps['action']
  ) => {
    toast.custom(() => (
      <ToastCard
        title={title}
        description={description}
        type={type}
        action={action}
      />
    ));
  },
  copied: (text: string) =>
    customToast.show('copied', 'Copied to Clipboard', text),

  retryRequested: () =>
    customToast.show(
      'retry',
      'Retry Request Sent',
      "We'll process your request shortly"
    ),

  loading: (title: string) =>
    customToast.show('loading', title, 'Please wait...')
};
