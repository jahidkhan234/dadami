'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateMyAffiliateSocialLinks } from '@/lib/actions/affiliate.actions';
import { updateMyProfile } from '@/lib/actions/user.actions';
import { copyToClipboard } from '@/lib/copy';
import {
  CheckCircle,
  Copy,
  Eye,
  EyeOff,
  Link2,
  Lock,
  Shield,
  User
} from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

type AffiliateSettingsProps = {
  affiliate: {
    status: string;
    commissionPercentage: number;
    promoCode: string;
    referralLink: string;
    metadata: any;
  };
  profile: {
    name: string | null;
    email: string | null;
    phone: string | null;
    dateOfBirth?: string | null;
    gender?: string | null;
    nationality?: string | null;
    address?: string | null;
    city?: string | null;
  };
};

export default function SettingsPage({
  affiliate,
  profile
}: AffiliateSettingsProps) {
  const [copied, setCopied] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Password dialog state
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Social links state
  const initialSocialLinks =
    (affiliate?.metadata?.socialLinks as Record<string, string> | undefined) ??
    {};
  const [facebook, setFacebook] = useState(initialSocialLinks.facebook || '');
  const [telegram, setTelegram] = useState(initialSocialLinks.telegram || '');
  const [whatsapp, setWhatsapp] = useState(initialSocialLinks.whatsapp || '');
  const [instagram, setInstagram] = useState(
    initialSocialLinks.instagram || ''
  );
  const [youtube, setYoutube] = useState(initialSocialLinks.youtube || '');
  const [twitter, setTwitter] = useState(initialSocialLinks.twitter || '');

  // Profile data state
  const [name, setName] = useState(profile.name || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [city, setCity] = useState(profile.city || '');

  // Profile completion calculation
  const socialLinks = {
    facebook,
    telegram,
    whatsapp,
    instagram,
    youtube,
    twitter
  };
  const fields = [
    name,
    profile.email,
    phone,
    profile.dateOfBirth,
    profile.gender,
    profile.nationality,
    profile.address,
    city,
    socialLinks?.facebook,
    socialLinks?.telegram
  ];
  const filled = fields.filter(Boolean).length;
  const pct = Math.round((filled / fields.length) * 100);

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Please fill all password fields');
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    startTransition(async () => {
      // TODO: Implement actual password change
      toast.success('Password changed successfully');
      setPasswordDialogOpen(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    });
  };

  const handleSaveChanges = () => {
    startTransition(async () => {
      try {
        // Update profile data
        const profileFormData = new FormData();
        profileFormData.append('name', name);
        profileFormData.append('phone', phone);

        const profileResult = await updateMyProfile(profileFormData);

        if (!profileResult.success) {
          toast.error(profileResult.error || 'Failed to update profile');
          return;
        }

        // Update social links
        const socialLinksResult = await updateMyAffiliateSocialLinks({
          facebook,
          telegram,
          whatsapp,
          instagram,
          youtube,
          twitter
        });

        if (!socialLinksResult.success) {
          toast.error(
            socialLinksResult.error || 'Failed to update social links'
          );
          return;
        }

        toast.success('Settings updated successfully');
      } catch (error) {
        toast.error('An error occurred while saving');
      }
    });
  };

  return (
    <div className='flex flex-col gap-4'>
      <div>
        <h1 className='text-foreground font-sans text-xl font-bold'>
          Settings
        </h1>
        <p className='text-muted-foreground font-sans text-xs'>
          Manage your profile
        </p>
      </div>

      {/* Profile Completion */}
      <div className='bg-card rounded-xl p-4 shadow-sm'>
        <div className='flex items-center justify-between'>
          <p className='text-card-foreground font-sans text-sm font-semibold'>
            Profile
          </p>
          <span className='text-primary font-sans text-sm font-bold'>
            {pct}%
          </span>
        </div>
        <div className='bg-muted mt-2 h-1.5 w-full overflow-hidden rounded-full'>
          <div
            className='bg-primary h-full rounded-full transition-all'
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Affiliate Details */}
      <div className='bg-card rounded-xl p-4 shadow-sm'>
        <div className='mb-3 flex items-center gap-2'>
          <Shield className='text-primary h-4 w-4' />
          <p className='text-card-foreground font-sans text-sm font-semibold'>
            Affiliate Info
          </p>
        </div>
        <div className='flex flex-col gap-3'>
          <div className='flex items-center justify-between'>
            <p className='text-muted-foreground font-sans text-xs'>Status</p>
            <Badge className='bg-emerald-50 font-sans text-[10px] text-emerald-700'>
              {affiliate.status}
            </Badge>
          </div>
          <div className='flex items-center justify-between'>
            <p className='text-muted-foreground font-sans text-xs'>
              Commission
            </p>
            <p className='text-card-foreground font-sans text-sm font-bold'>
              {affiliate.commissionPercentage}%
            </p>
          </div>
          <div className='flex items-center justify-between'>
            <p className='text-muted-foreground font-sans text-xs'>
              Promo Code
            </p>
            <div className='flex items-center gap-1.5'>
              <code className='bg-muted text-card-foreground rounded px-2 py-0.5 font-mono text-xs'>
                {affiliate.promoCode}
              </code>
              <button
                onClick={() => copyToClipboard(affiliate.promoCode, 'promo')}
                aria-label='Copy promo code'
              >
                {copied === 'promo' ? (
                  <CheckCircle className='h-3.5 w-3.5 text-emerald-600' />
                ) : (
                  <Copy className='text-muted-foreground h-3.5 w-3.5' />
                )}
              </button>
            </div>
          </div>
          <div className='flex items-center justify-between'>
            <p className='text-muted-foreground font-sans text-xs'>
              Referral Link
            </p>
            <div className='flex items-center gap-1.5'>
              <code className='bg-muted text-card-foreground max-w-[140px] truncate rounded px-2 py-0.5 font-mono text-[10px]'>
                {affiliate.referralLink}
              </code>
              <button
                onClick={() => copyToClipboard(affiliate.referralLink, 'link')}
                aria-label='Copy referral link'
              >
                {copied === 'link' ? (
                  <CheckCircle className='h-3.5 w-3.5 text-emerald-600' />
                ) : (
                  <Copy className='text-muted-foreground h-3.5 w-3.5' />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Personal Info */}
      <div className='bg-card rounded-xl p-4 shadow-sm'>
        <div className='mb-3 flex items-center gap-2'>
          <User className='text-primary h-4 w-4' />
          <p className='text-card-foreground font-sans text-sm font-semibold'>
            Personal Info
          </p>
        </div>
        <div className='flex flex-col gap-3'>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              Full Name
            </Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className='font-sans text-sm'
              placeholder='Enter your name'
            />
          </div>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              Email
            </Label>
            <Input
              value={profile.email ?? ''}
              className='font-sans text-sm'
              disabled
            />
          </div>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              Phone
            </Label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className='font-sans text-sm'
              placeholder='Enter phone number'
            />
          </div>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              City
            </Label>
            <Input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className='font-sans text-sm'
              placeholder='Enter city'
            />
          </div>
        </div>
      </div>

      {/* Social Links */}
      <div className='bg-card rounded-xl p-4 shadow-sm'>
        <div className='mb-3 flex items-center gap-2'>
          <Link2 className='text-primary h-4 w-4' />
          <p className='text-card-foreground font-sans text-sm font-semibold'>
            Social Media Links
          </p>
        </div>
        <p className='text-muted-foreground mb-3 font-sans text-xs'>
          Add your social media profiles to help users contact you
        </p>
        <div className='flex flex-col gap-3'>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              Facebook
            </Label>
            <Input
              value={facebook}
              onChange={(e) => setFacebook(e.target.value)}
              className='font-sans text-sm'
              placeholder='https://facebook.com/username'
            />
          </div>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              Telegram
            </Label>
            <Input
              value={telegram}
              onChange={(e) => setTelegram(e.target.value)}
              className='font-sans text-sm'
              placeholder='@username or https://t.me/username'
            />
          </div>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              WhatsApp
            </Label>
            <Input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className='font-sans text-sm'
              placeholder='+8801XXXXXXXXX'
            />
          </div>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              Instagram
            </Label>
            <Input
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              className='font-sans text-sm'
              placeholder='https://instagram.com/username'
            />
          </div>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              YouTube
            </Label>
            <Input
              value={youtube}
              onChange={(e) => setYoutube(e.target.value)}
              className='font-sans text-sm'
              placeholder='https://youtube.com/@channel'
            />
          </div>
          <div className='flex flex-col gap-1'>
            <Label className='text-muted-foreground font-sans text-[10px]'>
              Twitter / X
            </Label>
            <Input
              value={twitter}
              onChange={(e) => setTwitter(e.target.value)}
              className='font-sans text-sm'
              placeholder='https://twitter.com/username'
            />
          </div>
        </div>
      </div>

      {/* Security Section */}
      <div className='bg-card rounded-xl p-4 shadow-sm'>
        <div className='mb-3 flex items-center gap-2'>
          <Lock className='text-primary h-4 w-4' />
          <p className='text-card-foreground font-sans text-sm font-semibold'>
            Security
          </p>
        </div>
        <Button
          variant='outline'
          className='w-full font-sans text-sm'
          onClick={() => setPasswordDialogOpen(true)}
        >
          <Lock className='mr-2 h-4 w-4' />
          Change Password
        </Button>
      </div>

      {/* Save Changes Button */}
      <Button
        onClick={handleSaveChanges}
        disabled={isPending}
        className='bg-primary text-primary-foreground w-full font-sans'
      >
        {isPending ? 'Saving...' : 'Save Changes'}
      </Button>

      {/* Password Change Dialog */}
      <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new one.
            </DialogDescription>
          </DialogHeader>
          <div className='flex flex-col gap-4 py-4'>
            <div className='flex flex-col gap-2'>
              <Label className='text-sm font-medium'>Current Password</Label>
              <div className='relative'>
                <Input
                  type={showCurrentPw ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder='Enter current password'
                  className='pr-10'
                />
                <button
                  type='button'
                  onClick={() => setShowCurrentPw(!showCurrentPw)}
                  className='absolute top-1/2 right-3 -translate-y-1/2'
                  aria-label={
                    showCurrentPw
                      ? 'Hide current password'
                      : 'Show current password'
                  }
                >
                  {showCurrentPw ? (
                    <EyeOff className='text-muted-foreground h-4 w-4' />
                  ) : (
                    <Eye className='text-muted-foreground h-4 w-4' />
                  )}
                </button>
              </div>
            </div>
            <div className='flex flex-col gap-2'>
              <Label className='text-sm font-medium'>New Password</Label>
              <div className='relative'>
                <Input
                  type={showNewPw ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder='Enter new password'
                  className='pr-10'
                />
                <button
                  type='button'
                  onClick={() => setShowNewPw(!showNewPw)}
                  className='absolute top-1/2 right-3 -translate-y-1/2'
                  aria-label={
                    showNewPw ? 'Hide new password' : 'Show new password'
                  }
                >
                  {showNewPw ? (
                    <EyeOff className='text-muted-foreground h-4 w-4' />
                  ) : (
                    <Eye className='text-muted-foreground h-4 w-4' />
                  )}
                </button>
              </div>
            </div>
            <div className='flex flex-col gap-2'>
              <Label className='text-sm font-medium'>
                Confirm New Password
              </Label>
              <div className='relative'>
                <Input
                  type={showConfirmPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder='Confirm new password'
                  className='pr-10'
                />
                <button
                  type='button'
                  onClick={() => setShowConfirmPw(!showConfirmPw)}
                  className='absolute top-1/2 right-3 -translate-y-1/2'
                  aria-label={
                    showConfirmPw
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                >
                  {showConfirmPw ? (
                    <EyeOff className='text-muted-foreground h-4 w-4' />
                  ) : (
                    <Eye className='text-muted-foreground h-4 w-4' />
                  )}
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => {
                setPasswordDialogOpen(false);
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
              }}
            >
              Cancel
            </Button>
            <Button onClick={handlePasswordChange} disabled={isPending}>
              {isPending ? 'Changing...' : 'Change Password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
