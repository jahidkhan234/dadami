'use client';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const TRAFFIC_OPTIONS = [
  { value: 'Facebook', label: 'Facebook' },
  { value: 'YouTube', label: 'YouTube' },
  { value: 'TikTok', label: 'TikTok' },
  { value: 'Telegram', label: 'Telegram' },
  { value: 'Website', label: 'Website' },
  { value: 'Other', label: 'Other' }
];

const affiliateApplicationSchema = z.object({
  fullName: z.string().min(1, 'নাম দিন'),
  email: z.string().min(1, 'ইমেইল দিন').email('সঠিক ইমেইল দিন'),
  phone: z.string().min(1, 'টেলিগ্রাম নম্বর দিন'),
  website: z.string().optional(),
  trafficSource: z.string().min(1, 'ট্র্যাফিক সোর্স নির্বাচন করুন'),
  message: z.string().optional(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'অ্যাপ্লাই করতে শর্ত মেনে নিতে হবে' })
  })
});

type AffiliateApplicationValues = z.infer<typeof affiliateApplicationSchema>;

const defaultValues: AffiliateApplicationValues = {
  fullName: '',
  email: '',
  phone: '',
  website: '',
  trafficSource: '',
  message: '',
  acceptTerms: false as unknown as true
};

export function AffiliateApplicationForm() {
  const form = useForm<AffiliateApplicationValues>({
    resolver: zodResolver(affiliateApplicationSchema),
    defaultValues,
    mode: 'onTouched'
  });

  const onSubmit = async (values: AffiliateApplicationValues) => {
    try {
      const res = await fetch('/api/partner-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: values.fullName.trim(),
          email: values.email.trim().toLowerCase(),
          phone: values.phone.trim(),
          website: values.website?.trim() || null,
          trafficSource: values.trafficSource.trim(),
          message: values.message?.trim() || null,
          paymentMethod: null,
          socialLinks: null
        })
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok || !json.success) {
        const errMsg = json.error || 'আবেদন জমা দেওয়া যায়নি।';
        toast.error(errMsg);
        if (res.status === 409 && typeof errMsg === 'string') {
          if (errMsg.includes('ইমেইল'))
            form.setError('email', { message: errMsg });
          else if (errMsg.includes('ফোন'))
            form.setError('phone', { message: errMsg });
        }
        return;
      }

      toast.success('আবেদন জমা হয়েছে। শীঘ্রই যোগাযোগ করা হবে।');
      form.reset(defaultValues);
    } catch (e) {
      toast.error('আবেদন জমা দেওয়া যায়নি।');
    }
  };

  const isSubmitting = form.formState.isSubmitting;

  return (
    <div className='rounded-2xl border border-white/10 bg-white/5 p-6'>
      <h3 className='mb-4 text-lg font-semibold'>Application Form</h3>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='grid gap-4'>
          <FormField
            control={form.control}
            name='fullName'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder='Enter your full name'
                    className='bg-white/5 text-white placeholder:text-white/50'
                    {...field}
                  />
                </FormControl>
                <FormMessage className='text-destructive' />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='email'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type='email'
                    placeholder='Enter your email address'
                    className='bg-white/5 text-white placeholder:text-white/50'
                    {...field}
                  />
                </FormControl>
                <FormDescription className='text-white/60'>
                  এই ইমেইল দিয়ে সাইটে বা অ্যাফিলিয়েট অ্যাকাউন্ট থাকা যাবে না।
                </FormDescription>
                <FormMessage className='text-destructive' />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='phone'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Phone Number (Telegram)</FormLabel>
                <FormControl>
                  <Input
                    placeholder='Enter your Telegram number'
                    className='bg-white/5 text-white placeholder:text-white/50'
                    {...field}
                  />
                </FormControl>
                <FormDescription className='text-white/60'>
                  টেলিগ্রামে যে নম্বর আছে সেই নম্বর দিন। এই নম্বর বা ইমেইল দিয়ে
                  কোনো অ্যাকাউন্ট থাকা যাবে না।
                </FormDescription>
                <FormMessage className='text-destructive' />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='website'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Website (optional)</FormLabel>
                <FormControl>
                  <Input
                    placeholder='Enter your website URL'
                    className='bg-white/5 text-white placeholder:text-white/50'
                    {...field}
                  />
                </FormControl>
                <FormMessage className='text-destructive' />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='trafficSource'
            render={({ field }) => (
              <FormItem>
                <FormLabel> Source</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className='bg-white/5 text-white'>
                      <SelectValue placeholder='Select traffic source' />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {TRAFFIC_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage className='text-destructive' />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='message'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Note</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='Enter any additional notes...'
                    className='min-h-[80px] bg-white/5 text-white placeholder:text-white/50'
                    {...field}
                  />
                </FormControl>
                <FormMessage className='text-destructive' />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='acceptTerms'
            render={({ field }) => (
              <FormItem>
                <div className='flex items-center gap-2'>
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      onBlur={field.onBlur}
                      ref={field.ref}
                    />
                  </FormControl>
                  <div className='flex flex-wrap gap-1'>
                    <Label>
                      আমি
                      <Link
                        href='/terms'
                        target='_blank'
                        rel='noopener noreferrer'
                        className='text-emerald-400 underline'
                      >
                        শর্তাবলী
                      </Link>
                    </Label>
                    <p className='text-muted-foreground'>
                      ও অ্যাফিলিয়েট নিয়ম মেনে আবেদন করছি।
                    </p>
                  </div>
                </div>
                <FormMessage className='text-destructive' />
              </FormItem>
            )}
          />

          <Button
            type='submit'
            disabled={isSubmitting}
            className='w-full bg-emerald-600 hover:bg-emerald-700'
          >
            {isSubmitting ? 'জমা হচ্ছে...' : 'আবেদন জমা দিন'}
          </Button>
        </form>
      </Form>
    </div>
  );
}
