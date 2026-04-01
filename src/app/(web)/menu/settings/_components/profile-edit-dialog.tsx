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

type ProfileEditDialogProps = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  userId: string;
  username: string;
  name: string;
  phone?: string | null;
};

const ProfileEditDialog = ({
  open,
  onOpenChange,
  userId,
  username,
  name,
  phone
}: ProfileEditDialogProps) => {
  const t = useTranslations('BettingHomePage');
  const [formName, setFormName] = useState(name);
  const [formPhone, setFormPhone] = useState(phone ?? '');
  const [formAddress, setFormAddress] = useState('');
  const [formCity, setFormCity] = useState('');
  const [formGender, setFormGender] = useState('');
  const [formNationality, setFormNationality] = useState('');
  const [formDob, setFormDob] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/me/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          username,
          name: formName,
          phone: formPhone,
          address: formAddress,
          city: formCity,
          gender: formGender,
          nationality: formNationality,
          dateOfBirth: formDob ? new Date(formDob).toISOString() : null
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update profile');
      }
      setMessage('Profile updated');
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='border border-white/10 bg-[#04120a] text-white sm:max-w-md'>
        <DialogHeader>
          <DialogTitle>{t('settings.mainData.title')}</DialogTitle>
          <DialogDescription className='text-white/60'>
            {t('settings.header.description')}
          </DialogDescription>
        </DialogHeader>
        <form className='space-y-3' onSubmit={handleSubmit}>
          <div className='space-y-1'>
            <label className='text-sm text-white/70'>
              {t('settings.mainData.name')}
            </label>
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              required
              className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
            />
          </div>
          <div className='space-y-1'>
            <label className='text-sm text-white/70'>
              {t('settings.contactInfo.phoneNumber')}
            </label>
            <Input
              value={formPhone}
              onChange={(e) => setFormPhone(e.target.value)}
              placeholder='+8801XXXXXXXXX'
              className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
            />
          </div>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
            <div className='space-y-1'>
              <label className='text-sm text-white/70'>
                {t('settings.mainData.gender') || 'Gender'}
              </label>
              <Input
                value={formGender}
                onChange={(e) => setFormGender(e.target.value)}
                placeholder='Male / Female / Other'
                className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
              />
            </div>
            <div className='space-y-1'>
              <label className='text-sm text-white/70'>
                {t('settings.mainData.nationality') || 'Nationality'}
              </label>
              <Input
                value={formNationality}
                onChange={(e) => setFormNationality(e.target.value)}
                placeholder='Bangladeshi'
                className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
              />
            </div>
          </div>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
            <div className='space-y-1'>
              <label className='text-sm text-white/70'>
                {t('settings.mainData.address') || 'Address'}
              </label>
              <Input
                value={formAddress}
                onChange={(e) => setFormAddress(e.target.value)}
                placeholder='Street, area'
                className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
              />
            </div>
            <div className='space-y-1'>
              <label className='text-sm text-white/70'>
                {t('settings.mainData.city') || 'City'}
              </label>
              <Input
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
                placeholder='City'
                className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
              />
            </div>
          </div>
          <div className='space-y-1'>
            <label className='text-sm text-white/70'>
              {t('settings.mainData.dateOfBirth')}
            </label>
            <Input
              type='date'
              value={formDob}
              onChange={(e) => setFormDob(e.target.value)}
              className='border-white/10 bg-white/5 text-white placeholder:text-white/40'
            />
          </div>
          {message && <p className='text-sm text-emerald-300'>{message}</p>}
          {error && <p className='text-sm text-red-300'>{error}</p>}
          <Button
            type='submit'
            disabled={isLoading}
            className='w-full bg-emerald-500 text-white hover:bg-emerald-400 disabled:opacity-60'
          >
            {isLoading
              ? t('settings.dialogs.profile.saving', { default: 'Saving...' })
              : t('settings.contactInfo.manage')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileEditDialog;
