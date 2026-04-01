'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle, Users } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const managerApplicationSchema = z.object({
  tlCode: z.string().min(2, 'TL Code is required'),
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores allowed'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(10, 'Phone number is required'),
  website: z.string().url('Invalid URL').optional().or(z.literal('')),
  trafficSource: z.string().min(2, 'Please describe your traffic sources'),
  experience: z.string().min(10, 'Please describe your experience'),
  expectedTeamSize: z.string().min(1, 'Expected team size is required'),
  message: z.string().optional()
});

export default function ApplyManagerPage() {
  const searchParams = useSearchParams();
  const tlCodeFromUrl = searchParams.get('tl') || '';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const form = useForm<z.infer<typeof managerApplicationSchema>>({
    resolver: zodResolver(managerApplicationSchema),
    defaultValues: {
      tlCode: tlCodeFromUrl,
      fullName: '',
      email: '',
      username: '',
      password: '',
      phone: '',
      website: '',
      trafficSource: '',
      experience: '',
      expectedTeamSize: '',
      message: ''
    }
  });

  async function onSubmit(values: z.infer<typeof managerApplicationSchema>) {
    setIsSubmitting(true);
    try {
      const response = await fetch('/api/apply/manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit application');
      }

      setIsSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSubmitted) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 px-4'>
        <Card className='w-full max-w-md border-slate-700 bg-slate-800/80 text-white'>
          <CardContent className='flex flex-col items-center p-8 text-center'>
            <div className='mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20'>
              <CheckCircle className='h-10 w-10 text-emerald-400' />
            </div>
            <h2 className='text-2xl font-bold'>Application Submitted!</h2>
            <p className='mt-3 text-slate-300'>
              Thank you for applying to become an Affiliate Manager. Your Team
              Leader will review your application and get back to you soon.
            </p>
            <Link href='/' className='mt-6'>
              <Button
                variant='outline'
                className='border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white'
              >
                Return Home
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-slate-900 px-4 py-12'>
      <div className='mx-auto max-w-2xl'>
        {/* Header */}
        <div className='mb-8 text-center'>
          <div className='mb-4 flex justify-center'>
            <div className='flex h-16 w-16 items-center justify-center rounded-full bg-purple-500/20'>
              <Users className='h-8 w-8 text-purple-400' />
            </div>
          </div>
          <h1 className='text-3xl font-bold text-white'>
            Become an Affiliate Manager
          </h1>
          <p className='mt-2 text-slate-400'>
            Join our affiliate program and lead your own team of affiliates
          </p>
        </div>

        {/* Application Form */}
        <Card className='border-slate-700/50 bg-slate-800/50 shadow-xl backdrop-blur-sm'>
          <CardHeader>
            <CardTitle className='text-white'>Manager Application</CardTitle>
            <CardDescription className='text-slate-400'>
              Fill out the form below to apply. You'll need a valid TL Code from
              your Team Leader.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className='space-y-5'
              >
                {/* TL Code */}
                <FormField
                  control={form.control}
                  name='tlCode'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-slate-300'>
                        Team Leader Code *
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder='Enter the TL code provided to you'
                          className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className='text-slate-500'>
                        Get this code from your Team Leader
                      </FormDescription>
                      <FormMessage className='text-red-400' />
                    </FormItem>
                  )}
                />

                <div className='grid gap-4 md:grid-cols-2'>
                  {/* Full Name */}
                  <FormField
                    control={form.control}
                    name='fullName'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-slate-300'>
                          Full Name *
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder='Your full name'
                            className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className='text-red-400' />
                      </FormItem>
                    )}
                  />

                  {/* Email */}
                  <FormField
                    control={form.control}
                    name='email'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-slate-300'>
                          Email *
                        </FormLabel>
                        <FormControl>
                          <Input
                            type='email'
                            placeholder='your@email.com'
                            className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className='text-red-400' />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Login Credentials */}
                <div className='rounded-lg border border-slate-600/50 bg-slate-700/30 p-4'>
                  <h3 className='mb-3 text-sm font-medium text-slate-300'>
                    Login Credentials
                  </h3>
                  <div className='grid gap-4 md:grid-cols-2'>
                    {/* Username */}
                    <FormField
                      control={form.control}
                      name='username'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='text-slate-300'>
                            Username *
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder='Choose a username'
                              className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className='text-slate-500'>
                            Only letters, numbers, and underscores
                          </FormDescription>
                          <FormMessage className='text-red-400' />
                        </FormItem>
                      )}
                    />

                    {/* Password */}
                    <FormField
                      control={form.control}
                      name='password'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='text-slate-300'>
                            Password *
                          </FormLabel>
                          <FormControl>
                            <Input
                              type='password'
                              placeholder='Choose a password'
                              className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className='text-slate-500'>
                            Minimum 6 characters
                          </FormDescription>
                          <FormMessage className='text-red-400' />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className='grid gap-4 md:grid-cols-2'>
                  {/* Phone */}
                  <FormField
                    control={form.control}
                    name='phone'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-slate-300'>
                          Phone Number *
                        </FormLabel>
                        <FormControl>
                          <Input
                            type='tel'
                            placeholder='+91 XXXXX XXXXX'
                            className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className='text-red-400' />
                      </FormItem>
                    )}
                  />

                  {/* Website */}
                  <FormField
                    control={form.control}
                    name='website'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-slate-300'>
                          Website (Optional)
                        </FormLabel>
                        <FormControl>
                          <Input
                            type='url'
                            placeholder='https://yourwebsite.com'
                            className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                            {...field}
                          />
                        </FormControl>
                        <FormMessage className='text-red-400' />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Traffic Source */}
                <FormField
                  control={form.control}
                  name='trafficSource'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-slate-300'>
                        Traffic Sources *
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Describe how you plan to bring affiliates (e.g., Social media, YouTube, Telegram groups, etc.)'
                          className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className='text-red-400' />
                    </FormItem>
                  )}
                />

                {/* Experience */}
                <FormField
                  control={form.control}
                  name='experience'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-slate-300'>
                        Previous Experience *
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Describe your experience in affiliate marketing, team management, etc.'
                          className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className='text-red-400' />
                    </FormItem>
                  )}
                />

                {/* Expected Team Size */}
                <FormField
                  control={form.control}
                  name='expectedTeamSize'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-slate-300'>
                        Expected Team Size *
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className='border-slate-600 bg-slate-700/50 text-white'>
                            <SelectValue placeholder='Select expected team size' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value='1-5'>1-5 affiliates</SelectItem>
                          <SelectItem value='6-10'>6-10 affiliates</SelectItem>
                          <SelectItem value='11-25'>
                            11-25 affiliates
                          </SelectItem>
                          <SelectItem value='26-50'>
                            26-50 affiliates
                          </SelectItem>
                          <SelectItem value='50+'>50+ affiliates</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className='text-red-400' />
                    </FormItem>
                  )}
                />

                {/* Additional Message */}
                <FormField
                  control={form.control}
                  name='message'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='text-slate-300'>
                        Additional Information (Optional)
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder='Any additional information you want to share...'
                          className='border-slate-600 bg-slate-700/50 text-white placeholder:text-slate-400'
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className='text-red-400' />
                    </FormItem>
                  )}
                />

                {/* Submit Button */}
                <Button
                  type='submit'
                  disabled={isSubmitting}
                  className='h-12 w-full bg-purple-600 text-white hover:bg-purple-700'
                >
                  {isSubmitting ? (
                    <span className='flex items-center gap-2'>
                      <span className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
                      Submitting...
                    </span>
                  ) : (
                    'Submit Application'
                  )}
                </Button>

                {/* Links */}
                <div className='flex flex-col gap-2 pt-4 text-center text-sm'>
                  <p className='text-slate-400'>
                    Want to become an Affiliate instead?{' '}
                    <Link
                      href='/apply/affiliate'
                      className='text-purple-400 hover:text-purple-300'
                    >
                      Apply as Affiliate
                    </Link>
                  </p>
                  <p className='text-slate-400'>
                    Already have an account?{' '}
                    <Link
                      href='/partner/login'
                      className='text-purple-400 hover:text-purple-300'
                    >
                      Sign In
                    </Link>
                  </p>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
