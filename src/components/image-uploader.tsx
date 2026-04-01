'use client';

import type React from 'react';

import { cn } from '@/lib/utils';
import { Camera, Check, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface ImageUploaderProps {
  title?: string;
  onUpload?: (url: string) => void;
  className?: string;
  accept?: string;
  maxSize?: number; // in MB,
  reset?: boolean;
}

export function ImageUploader({
  title = 'Upload Image',
  onUpload,
  className,
  accept = 'image/*',
  maxSize = 5,
  reset = false
}: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (reset) {
      setUploadedUrl(null);
    }
  }, [uploadedUrl, reset]);

  const handleFileSelect = async (file: File) => {
    setError(null);

    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`File size must be less than ${maxSize}MB`);
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Upload failed');
      }
      setUploadedUrl(result.url);
      onUpload?.(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleReset = async () => {
    if (!uploadedUrl) return;

    setIsDeleting(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/delete?url=${encodeURIComponent(uploadedUrl)}`,
        {
          method: 'DELETE'
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to delete file');
      }

      setUploadedUrl(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete file');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className={cn('mx-auto w-full max-w-md', className)}>
      <div
        className={cn(
          'relative cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors',
          isDragOver && 'border-primary bg-primary/5',
          uploadedUrl && 'border-green-500 bg-green-50 dark:bg-green-950/20',
          error && 'border-red-500 bg-red-50 dark:bg-red-950/20',
          !uploadedUrl &&
            !error &&
            'border-muted-foreground/25 hover:border-primary/50'
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type='file'
          accept={accept}
          onChange={handleFileChange}
          className='hidden'
        />

        {uploadedUrl ? (
          <div className='space-y-4'>
            <div className='relative mx-auto overflow-hidden rounded-lg border'>
              <img
                src={uploadedUrl || '/placeholder.svg'}
                alt='Uploaded'
                className='h-full w-full object-cover'
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleReset();
                }}
                disabled={isDeleting}
                className='absolute top-2 right-2 rounded-full bg-red-500 p-1 text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50'
              >
                {isDeleting ? (
                  <div className='h-3 w-3 animate-spin rounded-full border border-white border-t-transparent'></div>
                ) : (
                  <X className='h-3 w-3' />
                )}
              </button>
            </div>
            <div className='flex items-center justify-center gap-2 text-green-600 dark:text-green-400'>
              <Check className='h-4 w-4' />
              <span className='text-sm font-medium'>Upload successful</span>
            </div>
          </div>
        ) : (
          <div className='space-y-4'>
            <div className='flex justify-center'>
              {isUploading ? (
                <div className='border-primary h-12 w-12 animate-spin rounded-full border-b-2'></div>
              ) : (
                <Upload className='text-muted-foreground h-12 w-12' />
              )}
            </div>

            <div className='space-y-2'>
              <p className='text-foreground text-sm font-medium'>{title}</p>
              <p className='text-muted-foreground text-xs'>
                Drag and drop or click to select
              </p>
              <p className='text-muted-foreground text-xs'>
                Max size: {maxSize}MB
              </p>
            </div>

            {!isUploading && (
              <span className='border-muted-foreground/25 text-muted-foreground hover:border-primary hover:text-primary inline-flex items-center gap-2 rounded-md border bg-transparent px-2.5 py-1 text-sm'>
                <Camera className='h-4 w-4' />
                Upload
              </span>
            )}
          </div>
        )}

        {error && (
          <div className='mt-4 rounded-md border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950/20'>
            <p className='text-sm text-red-600 dark:text-red-400'>{error}</p>
          </div>
        )}
      </div>
    </div>
  );
}
