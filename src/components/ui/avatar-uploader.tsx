'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useRef, useState } from 'react';

interface AvatarUploaderProps {
  label?: string;
  value?: string;
  name?: string; // optional hidden input name for form posting
  disabled?: boolean;
  onChange?: (url: string) => void;
}

export default function AvatarUploader({
  label = 'Profile Image',
  value,
  name,
  disabled,
  onChange
}: AvatarUploaderProps) {
  const [preview, setPreview] = useState<string>(value || '');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleUpload(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    if (!res.ok) throw new Error('Upload failed');
    const data = await res.json();
    return data.url as string;
  }

  return (
    <div className='grid gap-2'>
      <Label htmlFor='avatarUploader'>{label}</Label>
      {preview ? (
        <img
          src={preview}
          alt='Preview'
          className='h-24 w-24 rounded-md object-cover'
        />
      ) : null}
      <div className='flex items-center gap-2'>
        <Input
          ref={fileInputRef}
          id='avatarUploader'
          type='file'
          accept='image/*'
          disabled={uploading || disabled}
          onChange={async (e) => {
            const file = e.currentTarget.files?.[0];
            if (!file) return;
            try {
              setUploading(true);
              const url = await handleUpload(file);
              setPreview(url);
              if (onChange) onChange(url);
            } catch (err) {
              console.error(err);
            } finally {
              setUploading(false);
            }
          }}
        />
        {name ? (
          <Input id={name} name={name} type='hidden' defaultValue={preview} />
        ) : null}
        <Button
          type='button'
          variant='outline'
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || disabled}
        >
          {uploading ? 'Uploading…' : 'Choose Image'}
        </Button>
      </div>
    </div>
  );
}
