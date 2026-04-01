'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  updateAffiliateDetails,
  updateAffiliateUser
} from '@/lib/actions/affiliate-admin.actions';
import { changeUserPassword } from '@/lib/actions/user.actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { AffiliateStatus } from '@prisma/client';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const userFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional()
});

const affiliateFormSchema = z.object({
  commissionPercentage: z
    .number()
    .min(0, 'Commission must be 0 or greater')
    .max(100, 'Commission cannot exceed 100%'),
  status: z.nativeEnum(AffiliateStatus)
});

type UserFormValues = z.infer<typeof userFormSchema>;
type AffiliateFormValues = z.infer<typeof affiliateFormSchema>;

type AffiliateEditFormProps = {
  affiliate: {
    id: string;
    userId: string;
    user: {
      id: string;
      name: string | null;
      username: string | null;
      email: string | null;
      phone: string | null;
    } | null;
    promoCode: string;
    commissionPercentage: number;
    status: AffiliateStatus;
  };
};

export function AffiliateEditForm({ affiliate }: AffiliateEditFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [newPassword, setNewPassword] = useState('');
  const [isPasswordPending, setIsPasswordPending] = useState(false);

  const userForm = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      name: affiliate.user?.name || '',
      username: affiliate.user?.username || '',
      email: affiliate.user?.email || '',
      phone: affiliate.user?.phone || ''
    }
  });

  const affiliateForm = useForm<AffiliateFormValues>({
    resolver: zodResolver(affiliateFormSchema),
    defaultValues: {
      commissionPercentage: affiliate.commissionPercentage,
      status: affiliate.status
    }
  });

  const onSubmitUser = (values: UserFormValues) => {
    startTransition(async () => {
      try {
        await updateAffiliateUser(affiliate.id, values);
        toast.success('User information updated');
        router.refresh();
      } catch (e: any) {
        toast.error(e?.message || 'Failed to update user information');
      }
    });
  };

  const onSubmitAffiliate = (values: AffiliateFormValues) => {
    startTransition(async () => {
      try {
        await updateAffiliateDetails(affiliate.id, values);
        toast.success('Affiliate details updated');
        router.refresh();
      } catch (e: any) {
        toast.error(e?.message || 'Failed to update affiliate details');
      }
    });
  };

  const handlePasswordReset = () => {
    if (!affiliate.user?.id) {
      toast.error('User ID not found');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setIsPasswordPending(true);
    changeUserPassword(affiliate.user.id, newPassword)
      .then((res) => {
        if (res.success) {
          toast.success('Password updated');
          setNewPassword('');
        } else {
          toast.error(res.error || 'Failed to update password');
        }
      })
      .catch(() => {
        toast.error('Failed to update password');
      })
      .finally(() => {
        setIsPasswordPending(false);
      });
  };

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <Link href={`/dashboard/affiliates/${affiliate.id}`}>
          <Button variant='outline' size='sm'>
            <ArrowLeft className='mr-2 h-4 w-4' />
            Back to Details
          </Button>
        </Link>
      </div>

      {/* User Information Form */}
      <Card>
        <CardHeader>
          <CardTitle>User Information</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...userForm}>
            <form
              onSubmit={userForm.handleSubmit(onSubmitUser)}
              className='space-y-4'
            >
              <div className='grid gap-4 md:grid-cols-2'>
                <FormField
                  control={userForm.control}
                  name='name'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder='Full name' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={userForm.control}
                  name='username'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input placeholder='Username' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={userForm.control}
                  name='email'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input type='email' placeholder='Email' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={userForm.control}
                  name='phone'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder='Phone' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className='flex justify-end'>
                <Button type='submit' disabled={isPending}>
                  <Save className='mr-2 h-4 w-4' />
                  Save User Info
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Password Reset */}
      <Card>
        <CardHeader>
          <CardTitle>Reset Password</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <div className='grid gap-2'>
              <label className='text-sm font-medium'>New Password</label>
              <Input
                type='password'
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder='Enter new password (min 6 characters)'
              />
              <p className='text-muted-foreground text-xs'>
                Password must be at least 6 characters long
              </p>
            </div>
            <div className='flex justify-end'>
              <Button
                onClick={handlePasswordReset}
                disabled={
                  isPasswordPending || !newPassword || newPassword.length < 6
                }
              >
                Reset Password
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Affiliate Details Form */}
      <Card>
        <CardHeader>
          <CardTitle>Affiliate Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...affiliateForm}>
            <form
              onSubmit={affiliateForm.handleSubmit(onSubmitAffiliate)}
              className='space-y-4'
            >
              <div className='grid gap-4 md:grid-cols-2'>
                <FormField
                  control={affiliateForm.control}
                  name='commissionPercentage'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Commission Percentage</FormLabel>
                      <FormControl>
                        <Input
                          type='number'
                          min={0}
                          max={100}
                          step={1}
                          {...field}
                          onChange={(e) =>
                            field.onChange(Number.parseInt(e.target.value) || 0)
                          }
                        />
                      </FormControl>
                      <FormDescription>
                        Commission percentage (0-100%)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={affiliateForm.control}
                  name='status'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={(value) =>
                          field.onChange(value as AffiliateStatus)
                        }
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Select status' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value={AffiliateStatus.ACTIVE}>
                            Active
                          </SelectItem>
                          <SelectItem value={AffiliateStatus.INACTIVE}>
                            Inactive
                          </SelectItem>
                          <SelectItem value={AffiliateStatus.SUSPENDED}>
                            Suspended
                          </SelectItem>
                          <SelectItem value={AffiliateStatus.PENDING_APPROVAL}>
                            Pending Approval
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className='bg-muted/50 rounded-md border p-3'>
                <div className='text-muted-foreground mb-1 text-xs'>
                  Promo Code (read-only)
                </div>
                <div className='font-mono font-medium'>
                  {affiliate.promoCode}
                </div>
              </div>
              <div className='flex justify-end'>
                <Button type='submit' disabled={isPending}>
                  <Save className='mr-2 h-4 w-4' />
                  Save Affiliate Details
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
