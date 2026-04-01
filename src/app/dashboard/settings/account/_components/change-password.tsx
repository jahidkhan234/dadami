'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/ui/password-input';
import { changeMyPassword } from '@/lib/actions/user.actions';
import { IconKey } from '@tabler/icons-react';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

function strengthScore(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score; // 0-5
}

export default function ChangePassword() {
  const [isPending, startTransition] = useTransition();
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);

  function onSubmit(formData: FormData) {
    setError(null);
    setOk(false);
    const newPassword = formData.get('newPassword') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      toast.error('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      toast.error('Password must be at least 6 characters');
      return;
    }

    startTransition(async () => {
      const res = await changeMyPassword(formData);
      if (!res.success) {
        setError(res.error || 'Failed to change password');
        toast.error(res.error || 'Failed to change password');
      } else {
        setOk(true);
        setNewPw('');
        setConfirmPw('');
        toast.success('Password updated successfully!');
      }
    });
  }

  const score = strengthScore(newPw);
  const meterColor =
    [
      'bg-red-500',
      'bg-orange-500',
      'bg-yellow-500',
      'bg-lime-500',
      'bg-green-600'
    ][Math.max(0, Math.min(score - 1, 4))] || 'bg-gray-300';

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center'>
          <IconKey className='mr-2 size-6' />
          Change Password
        </CardTitle>
        <CardDescription>
          আপনার একাউন্টের পাসওয়ার্ড নিরাপদে আপডেট করুন।
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={onSubmit} className='grid gap-6'>
          <div className='grid gap-2'>
            <Label htmlFor='currentPassword' className='text-sm font-medium'>
              Current Password
            </Label>
            <PasswordInput
              id='currentPassword'
              name='currentPassword'
              placeholder='Enter your current password'
              className='h-11'
              required
            />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='newPassword' className='text-sm font-medium'>
              New Password
            </Label>
            <PasswordInput
              id='newPassword'
              name='newPassword'
              placeholder='Enter your new password'
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              className='h-11'
              required
            />
            {newPw && (
              <div className='space-y-2'>
                <div className='flex items-center justify-between text-xs'>
                  <span className='text-muted-foreground'>
                    Password strength:
                  </span>
                  <span
                    className={`font-medium ${
                      score <= 2
                        ? 'text-red-600'
                        : score <= 3
                          ? 'text-orange-600'
                          : 'text-green-600'
                    }`}
                  >
                    {score <= 2 ? 'Weak' : score <= 3 ? 'Medium' : 'Strong'}
                  </span>
                </div>
                <div className='bg-muted h-2 w-full overflow-hidden rounded-full'>
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${meterColor}`}
                    style={{ width: `${(score / 5) * 100}%` }}
                  ></div>
                </div>
                <div className='text-muted-foreground text-xs'>
                  {newPw.length < 8 && 'At least 8 characters, '}
                  {!/[A-Z]/.test(newPw) && 'uppercase letter, '}
                  {!/[a-z]/.test(newPw) && 'lowercase letter, '}
                  {!/\d/.test(newPw) && 'number, '}
                  {!/[^A-Za-z0-9]/.test(newPw) && 'special character'}
                </div>
              </div>
            )}
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='confirmPassword' className='text-sm font-medium'>
              Confirm New Password
            </Label>
            <PasswordInput
              id='confirmPassword'
              name='confirmPassword'
              placeholder='Confirm your new password'
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              className='h-11'
              required
            />
            {confirmPw && newPw !== confirmPw && (
              <p className='text-xs text-red-600'>Passwords do not match</p>
            )}
            {confirmPw && newPw === confirmPw && newPw.length > 0 && (
              <p className='text-xs text-green-600'>✓ Passwords match</p>
            )}
          </div>

          {error && (
            <div className='rounded-md border border-red-200 bg-red-50 p-3'>
              <p className='text-sm text-red-600'>{error}</p>
            </div>
          )}

          {ok && (
            <div className='rounded-md border border-green-200 bg-green-50 p-3'>
              <p className='text-sm text-green-600'>
                ✓ Password updated successfully
              </p>
            </div>
          )}

          <div className='flex justify-end pt-2'>
            <Button
              type='submit'
              disabled={
                isPending || !newPw || !confirmPw || newPw !== confirmPw
              }
              className='min-w-[120px]'
            >
              {isPending ? 'Updating...' : 'Update Password'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
