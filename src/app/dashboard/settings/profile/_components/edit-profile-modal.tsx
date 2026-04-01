'use client';

import AvatarUploader from '@/components/ui/avatar-uploader';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateMyProfile } from '@/lib/actions/user.actions';
import { IconEdit } from '@tabler/icons-react';
import { useState, useTransition } from 'react';

export default function EditProfileModal({
  defaultValues
}: {
  defaultValues: {
    name: string;
    email: string;
    phone: string;
    profileImage: string;
  };
}) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [preview, setPreview] = useState<string>(defaultValues.profileImage);

  async function onSubmit(form: FormData) {
    startTransition(async () => {
      const result = await updateMyProfile(form);
      if (result?.success) {
        setOpen(false);
      } else if (result?.error) {
        console.error(result.error);
      }
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant='outline'>
          <IconEdit className='mr-2 h-4 w-4' />
          Edit Profile
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogDescription>
            Update your profile picture and contact information.
          </DialogDescription>
        </DialogHeader>
        <form action={onSubmit} className='grid gap-4'>
          <AvatarUploader
            label='Profile Image'
            value={preview}
            name='profileImage'
            onChange={(url) => setPreview(url)}
          />

          <div className='grid gap-2'>
            <Label htmlFor='name'>Full Name</Label>
            <Input
              id='name'
              name='name'
              defaultValue={defaultValues.name}
              required
            />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='email'>Email</Label>
            <Input
              id='email'
              name='email'
              type='email'
              defaultValue={defaultValues.email}
              required
            />
          </div>

          <div className='grid gap-2'>
            <Label htmlFor='phone'>Mobile Number</Label>
            <Input
              id='phone'
              name='phone'
              type='tel'
              defaultValue={defaultValues.phone}
            />
          </div>

          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={isPending}>
              Save Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
