'use client';

import { AlertModal } from '@/components/modal/alert-modal';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { EditSettingModal } from './edit-setting-modal';

interface CallActionProps {
  setting: {
    key: string;
    value: string;
    id: string;
  };
  handleDelete: (formData: FormData) => void;
}

export function CallAction({ setting, handleDelete }: CallActionProps) {
  const [open, setOpen] = useState(false);

  // We store a temporary loading state when submitting the form
  const [loading, setLoading] = useState(false);

  function handleConfirmDelete() {
    setLoading(true);
    // This programmatically submits the form (since we're using the AlertModal for confirmation)
    // Create a FormData instance with the key to pass to handleDelete
    const formData = new FormData();
    formData.set('key', setting.key);
    handleDelete(formData);
    toast.success(`${setting.key} deleted successfully`);
    setOpen(false);
    setLoading(false);
  }

  return (
    <div className='flex items-center gap-2'>
      <EditSettingModal setting={setting} />

      {/* Alert Modal for deletion confirmation */}
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirmDelete}
        loading={loading}
        title='অনুগ্রহ করে ডিলিট করার আগে ভাবুন 🚫'
        description={`এই সিস্টেম কনফিগারেশন ডিলিট করলে সাইট কাজ করা বন্ধ হয়ে যেতে পারে ⚠️\nডেভেলপারের সাথে আলোচনা করে, বুঝে শুনে সিদ্ধান্ত নিন 💡`}
      />

      <Button
        type='button'
        variant='destructive'
        size='sm'
        className='size-6 p-0'
        onClick={() => setOpen(true)}
      >
        <Trash2 className='size-3' />
      </Button>
    </div>
  );
}

export default CallAction;
