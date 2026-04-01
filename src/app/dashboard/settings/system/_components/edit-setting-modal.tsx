'use client';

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
import { updateSetting } from '@/lib/actions/setting.actions';
import { Edit, Save } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

interface EditSettingModalProps {
  setting: {
    key: string;
    value: string;
    id: string;
  };
}

export function EditSettingModal({ setting }: EditSettingModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setIsLoading(true);
    try {
      const value = formData.get('value') as string;
      const key = formData.get('key') as string;

      if (!value || !key) {
        toast.error('Please fill in all fields');
        setIsLoading(false);
        return;
      }

      await updateSetting(key, value);
      router.refresh();
      setIsOpen(false);
      toast.success('Setting updated successfully');
    } catch (error) {
      console.error('Failed to update setting:', error);
      toast.error('Failed to update setting. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant='outline' size='sm' className='h-6 p-0'>
          <Edit className='size-3' />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent className='sm:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle>Edit Setting</DialogTitle>
          <DialogDescription>
            Update the value for "{setting.key}". This change will be applied
            immediately.
          </DialogDescription>
        </DialogHeader>
        <form action={handleSubmit} className='space-y-4'>
          <input type='hidden' name='key' value={setting.key} />
          <div className='space-y-2'>
            <Label htmlFor='edit-key'>Setting Key</Label>
            <Input
              id='edit-key'
              value={setting.key}
              disabled
              className='bg-muted'
            />
          </div>
          <div className='space-y-2'>
            <Label htmlFor='edit-value'>Setting Value</Label>
            <Input
              id='edit-value'
              name='value'
              defaultValue={setting.value}
              placeholder='Enter the setting value'
              required
            />
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button type='submit' disabled={isLoading}>
              <Save className='mr-2 h-4 w-4' />
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
