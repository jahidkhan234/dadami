'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

type ChangePasswordDialogProps = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
};

const ChangePasswordDialog = ({
  open,
  onOpenChange
}: ChangePasswordDialogProps) => {
  const t = useTranslations('BettingHomePage');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setError(t('settings.dialogs.changePassword.passwordsDoNotMatch'));
      return;
    }
    setIsLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/me/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to change password');
      }
      setMessage(t('settings.dialogs.changePassword.passwordSaved') || 'Saved');
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='border border-white/10 bg-[#04120a] text-white sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>
            {t('settings.dialogs.changePassword.title')}
          </DialogTitle>
          <DialogDescription className='text-white/60'>
            {t('settings.dialogs.changePassword.description')}
          </DialogDescription>
        </DialogHeader>
        <form className='space-y-3' onSubmit={handleSubmit}>
          <div className='space-y-1'>
            <label className='text-sm text-white/70'>
              {t('settings.dialogs.changePassword.currentPassword')}
            </label>
            <Input
              type='password'
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
              required
            />
          </div>
          <div className='space-y-1'>
            <label className='text-sm text-white/70'>
              {t('settings.dialogs.changePassword.newPassword')}
            </label>
            <Input
              type='password'
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
              required
            />
          </div>
          <div className='space-y-1'>
            <label className='text-sm text-white/70'>
              {t('settings.dialogs.changePassword.confirmPassword')}
            </label>
            <Input
              type='password'
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
              required
            />
          </div>
          {message && <p className='text-sm text-emerald-300'>{message}</p>}
          {error && <p className='text-sm text-red-300'>{error}</p>}
          <Button
            type='submit'
            className='w-full bg-emerald-500 text-white hover:bg-emerald-400'
            disabled={isLoading}
          >
            {isLoading
              ? t('settings.dialogs.changePassword.saving') || 'Saving...'
              : t('settings.dialogs.changePassword.savePassword')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ChangePasswordDialog;
