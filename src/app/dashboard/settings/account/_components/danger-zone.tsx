'use client';

import { AlertModal } from '@/components/modal/alert-modal';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  deleteMyAccount,
  setMyAccountActive
} from '@/lib/actions/user.actions';
import { IconAlertCircle } from '@tabler/icons-react';
import { useState, useTransition } from 'react';

export default function DangerZone() {
  const [isPending, startTransition] = useTransition();
  const [confirm, setConfirm] = useState('');
  const [deactivated, setDeactivated] = useState(false);
  const [toggleOpen, setToggleOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const isActive = !deactivated;
  const [desiredActive, setDesiredActive] = useState<boolean | null>(null);
  const [deactivateText, setDeactivateText] = useState('');
  const [deactivateOpen, setDeactivateOpen] = useState(false);

  function applyToggle(nextActive: boolean) {
    startTransition(async () => {
      const res = await setMyAccountActive(nextActive);
      if (res.success) {
        setDeactivated(!nextActive ? true : false);
        // Reset input field after successful deactivation
        if (!nextActive) {
          setDeactivateText('');
        }
      }
      setDesiredActive(null);
      setToggleOpen(false);
      setDeactivateOpen(false);
    });
  }

  function removeAccount() {
    if (confirm !== 'DELETE') return;
    startTransition(async () => {
      const res = await deleteMyAccount();
      if (res.success) {
        // Redirect to login/home
        window.location.href = '/';
      }
    });
  }

  return (
    <Card className='border-red-300'>
      <CardHeader>
        <CardTitle className='flex items-center gap-2 text-red-600'>
          <IconAlertCircle className='size-5 text-red-600' />
          Danger Zone
        </CardTitle>
        <CardDescription>
          নিজের অ্যাকাউন্ট নিষ্ক্রিয় বা স্থায়ীভাবে মুছে ফেলুন।
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-4'>
        {!isActive && (
          <Alert className='border-yellow-200 bg-yellow-50'>
            <AlertTitle className='flex items-center gap-2 text-yellow-800'>
              <IconAlertCircle className='size-5 text-yellow-600' />
              Account is deactivated
            </AlertTitle>
            <AlertDescription className='text-yellow-700'>
              Your account is currently deactivated. Some features may not be
              available.
            </AlertDescription>
          </Alert>
        )}
        {/* Deactivate/Activate account */}
        {isActive ? (
          <div className='rounded-lg border border-orange-200 p-4'>
            <div className='mb-3'>
              <h3 className='text-sm font-semibold text-orange-800'>
                Deactivate Account
              </h3>
              <p className='mt-1 text-xs text-orange-700'>
                অস্থায়ী ডিঅ্যাকটিভ করার জন্য "DEACTIVATE MY ACCOUNT" টাইপ করুন।
              </p>
            </div>

            <div className='space-y-3'>
              <input
                className='h-10 w-full rounded-md border border-orange-200 bg-white px-3 py-2 text-sm ring-orange-200 outline-none focus-visible:border-orange-400 focus-visible:ring-2 focus-visible:ring-orange-200'
                placeholder='Deactivate my account'
                value={deactivateText}
                onChange={(e) => setDeactivateText(e.target.value)}
              />

              <div className='flex items-center justify-between'>
                <div className='text-xs text-orange-600'>
                  {deactivateText.trim() === 'Deactivate my account' ? (
                    <span className='text-green-600'>
                      ✓ Ready to deactivate
                    </span>
                  ) : (
                    <span>Type the exact text to enable deactivation</span>
                  )}
                </div>

                <Button
                  variant='outline'
                  className='border-orange-700 text-orange-500 hover:bg-white hover:text-orange-700'
                  disabled={
                    isPending ||
                    deactivateText.trim() !== 'DEACTIVATE MY ACCOUNT'
                  }
                  onClick={() => {
                    setDesiredActive(false);
                    setDeactivateOpen(true);
                  }}
                >
                  {isPending ? 'Processing...' : 'Deactivate Account'}
                </Button>
              </div>
            </div>

            <AlertModal
              isOpen={deactivateOpen}
              onClose={() => setDeactivateOpen(false)}
              onConfirm={() => applyToggle(false)}
              loading={isPending}
              title='Confirm deactivation'
              description='Your account will be deactivated. You can reactivate later by toggling the status back on.'
            />
          </div>
        ) : (
          <div className='rounded-lg border border-green-200 bg-green-50 p-4'>
            <div className='mb-3'>
              <h3 className='text-sm font-semibold text-green-800'>
                Reactivate Account
              </h3>
              <p className='mt-1 text-xs text-green-700'>
                আপনার অ্যাকাউন্ট পুনরায় সক্রিয় করতে নিচের বাটনে ক্লিক করুন।
              </p>
            </div>

            <div className='flex justify-end'>
              <Button
                variant='outline'
                className='border-green-300 text-green-700 hover:bg-green-100'
                disabled={isPending}
                onClick={() => {
                  setDesiredActive(true);
                  setToggleOpen(true);
                }}
              >
                {isPending ? 'Processing...' : 'Reactivate Account'}
              </Button>
            </div>
          </div>
        )}
        <AlertModal
          isOpen={toggleOpen}
          onClose={() => {
            setDesiredActive(null);
            setToggleOpen(false);
          }}
          onConfirm={() => {
            if (desiredActive === null) return setToggleOpen(false);
            applyToggle(desiredActive);
          }}
          loading={isPending}
          title={desiredActive ? 'Activate account' : 'Deactivate account'}
          description={
            desiredActive
              ? 'Your account will be set to active and accessible.'
              : 'You will not be able to access features that require an active account until you reactivate.'
          }
        />
        {/* Delete account */}
        <div className='rounded border p-3'>
          <p className='text-sm font-medium'>Delete account</p>
          <p className='text-muted-foreground mb-2 text-xs'>
            Type DELETE to confirm permanent deletion.
          </p>
          <input
            className='border-input ring-ring/50 focus-visible:border-ring h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm outline-none focus-visible:ring-[3px]'
            placeholder='DELETE'
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
          <div className='mt-2 flex justify-end'>
            <Button
              variant='destructive'
              disabled={isPending || confirm !== 'DELETE'}
              onClick={() => setDeleteOpen(true)}
            >
              Delete Account
            </Button>
            <AlertModal
              isOpen={deleteOpen}
              onClose={() => setDeleteOpen(false)}
              onConfirm={removeAccount}
              loading={isPending}
              title='Confirm account deletion'
              description='This action cannot be undone. Your account and related data will be permanently deleted.'
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
