'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { useTranslations } from 'next-intl';

type PhoneVerificationDialogProps = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  phone?: string | null;
};

const PhoneVerificationDialog = ({
  open,
  onOpenChange,
  phone
}: PhoneVerificationDialogProps) => {
  const t = useTranslations('BettingHomePage');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='border border-white/10 bg-[#04120a] text-white sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>
            {phone
              ? t('settings.dialogs.phoneVerification.managePhoneNumber')
              : t('settings.dialogs.phoneVerification.verifyPhoneNumber')}
          </DialogTitle>
          <DialogDescription className='text-white/60'>
            {t('settings.dialogs.phoneVerification.description')}
          </DialogDescription>
        </DialogHeader>
        <div className='space-y-3 text-sm text-white/70'>
          <p className='rounded-lg border border-white/10 bg-white/5 p-3'>
            Coming soon: phone verification flow. Your current phone:{' '}
            {phone || 'not added'}.
          </p>
          <Button
            type='button'
            className='w-full bg-emerald-500 text-white hover:bg-emerald-400'
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PhoneVerificationDialog;
