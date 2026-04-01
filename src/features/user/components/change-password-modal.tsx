'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Modal } from '@/components/ui/modal';
import { changeUserPassword } from '@/lib/actions/user.actions';
import { IconEye, IconEyeOff } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
  userName: string;
}

// Helper function for password validation:
// - at least 6 characters
// - at least 1 uppercase letter
// - at least 1 number
function validatePassword(password: string) {
  const minLength = 6;
  const hasCapital = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  if (password.length < minLength) {
    return 'Password must be at least 6 characters long';
  }
  if (!hasCapital) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!hasNumber) {
    return 'Password must contain at least one number';
  }
  return null;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  userId,
  userName
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  // Real-time validation states
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [confirmPasswordError, setConfirmPasswordError] = useState<
    string | null
  >(null);

  // Check if form is valid
  const isFormValid =
    newPassword.length >= 6 &&
    !passwordError &&
    !confirmPasswordError &&
    newPassword === confirmPassword;

  // Real-time password validation
  const handlePasswordChange = (password: string) => {
    setNewPassword(password);
    const error = validatePassword(password);
    setPasswordError(error);

    // Also validate confirm password if it has a value
    if (confirmPassword) {
      if (password !== confirmPassword) {
        setConfirmPasswordError('Passwords do not match');
      } else {
        setConfirmPasswordError(null);
      }
    }
  };

  // Real-time confirm password validation
  const handleConfirmPasswordChange = (password: string) => {
    setConfirmPassword(password);
    if (password && newPassword !== password) {
      setConfirmPasswordError('Passwords do not match');
    } else {
      setConfirmPasswordError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isFormValid) {
      return;
    }

    startTransition(async () => {
      try {
        const result = await changeUserPassword(userId, newPassword);
        if (result.success) {
          toast.success('Password changed successfully');
          onClose();
          setNewPassword('');
          setConfirmPassword('');
          router.refresh();
        } else {
          toast.error(result.error || 'Failed to change password');
        }
      } catch (error) {
        toast.error('Something went wrong');
      }
    });
  };

  const handleClose = () => {
    setNewPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setPasswordError(null);
    setConfirmPasswordError(null);
    onClose();
  };

  return (
    <Modal
      title='Change Password'
      description={`Change password for ${userName}`}
      isOpen={isOpen}
      onClose={handleClose}
    >
      <form onSubmit={handleSubmit} className='space-y-4'>
        <div className='space-y-2'>
          <Label htmlFor='newPassword'>New Password</Label>
          <div className='relative'>
            <Input
              id='newPassword'
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => handlePasswordChange(e.target.value)}
              placeholder='Enter new password'
              required
              minLength={6}
              className={`pr-10 ${passwordError ? 'border-red-500 focus:border-red-500' : ''}`}
              autoComplete='new-password'
            />
            <Button
              type='button'
              variant='ghost'
              size='sm'
              className='absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent'
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? (
                <IconEyeOff className='h-4 w-4' />
              ) : (
                <IconEye className='h-4 w-4' />
              )}
            </Button>
          </div>
          {passwordError && (
            <p className='text-sm text-red-500'>{passwordError}</p>
          )}
        </div>

        <div className='space-y-2'>
          <Label htmlFor='confirmPassword'>Confirm New Password</Label>
          <div className='relative'>
            <Input
              id='confirmPassword'
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => handleConfirmPasswordChange(e.target.value)}
              placeholder='Confirm new password'
              required
              minLength={6}
              className={`pr-10 ${confirmPasswordError ? 'border-red-500 focus:border-red-500' : ''}`}
              autoComplete='new-password'
            />
            <Button
              type='button'
              variant='ghost'
              size='sm'
              className='absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent'
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? (
                <IconEyeOff className='h-4 w-4' />
              ) : (
                <IconEye className='h-4 w-4' />
              )}
            </Button>
          </div>
          {confirmPasswordError && (
            <p className='text-sm text-red-500'>{confirmPasswordError}</p>
          )}
        </div>

        <div className='flex w-full items-center justify-end space-x-2 pt-6'>
          <Button
            type='button'
            variant='outline'
            onClick={handleClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type='submit' disabled={isPending || !isFormValid}>
            {isPending ? 'Changing...' : 'Change Password'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
