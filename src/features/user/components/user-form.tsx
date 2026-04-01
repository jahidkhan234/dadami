'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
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
import { Switch } from '@/components/ui/switch';
import { createUserAction, updateUserAction } from '@/lib/actions/user.actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { User, UserRole } from '@prisma/client';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';

const userFormSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  currency: z.string().optional(),
  role: z.nativeEnum(UserRole),
  isActive: z.boolean()
});

const userUpdateFormSchema = userFormSchema.omit({ password: true });

type UserFormData = z.infer<typeof userFormSchema>;
type UserUpdateFormData = z.infer<typeof userUpdateFormSchema>;

interface UserFormProps {
  initialData?: User | null;
  pageTitle: string;
  isEdit?: boolean;
}

const currencyOptions = [
  { label: 'BDT (Bangladeshi Taka)', value: 'BDT' },
  { label: 'USD (US Dollar)', value: 'USD' },
  { label: 'EUR (Euro)', value: 'EUR' },
  { label: 'GBP (British Pound)', value: 'GBP' }
];

const roleOptions = [
  { label: 'User', value: UserRole.USER },
  { label: 'Agent', value: UserRole.AGENT }
  // { label: 'Marketer', value: UserRole.MARKETER },
  // { label: 'Accountant', value: UserRole.ACCOUNTANT },
  // { label: 'Admin', value: UserRole.ADMIN },
  // { label: 'Super Admin', value: UserRole.SUPER_ADMIN }
];

export default function UserForm({
  initialData,
  pageTitle,
  isEdit = false
}: UserFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const defaultValues = isEdit
    ? {
        name: initialData?.name || '',
        username: initialData?.username || '',
        email: initialData?.email || '',
        phone: initialData?.phone || '',
        currency: initialData?.currency || 'BDT',
        role: initialData?.role || UserRole.USER,
        isActive: initialData?.isActive ?? true
      }
    : {
        name: '',
        username: '',
        email: '',
        phone: '',
        password: '',
        currency: 'BDT',
        role: UserRole.USER,
        isActive: true
      };

  const form = useForm<UserFormData | UserUpdateFormData>({
    resolver: zodResolver(isEdit ? userUpdateFormSchema : userFormSchema),
    defaultValues
  });

  function onSubmit(values: UserFormData | UserUpdateFormData) {
    startTransition(async () => {
      try {
        const formData = new FormData();

        Object.entries(values).forEach(([key, value]) => {
          if (value !== undefined && value !== null) {
            formData.append(key, value.toString());
          }
        });

        let result;
        if (isEdit && initialData) {
          result = await updateUserAction(initialData.id, formData);
        } else {
          result = await createUserAction(formData);
        }

        if (result.success) {
          toast.success(
            isEdit ? 'User updated successfully!' : 'User created successfully!'
          );
          router.push('/dashboard/users');
          router.refresh();
        } else {
          toast.error(result.error || 'Something went wrong');
        }
      } catch (error) {
        console.error('Form submission error:', error);
        toast.error('Something went wrong');
      }
    });
  }

  return (
    <Card className='w-full'>
      <CardHeader>
        <CardTitle className='text-left text-2xl font-bold'>
          {pageTitle}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
            <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter full name' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='username'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter username' {...field} />
                    </FormControl>
                    <FormMessage />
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
                        placeholder='Enter email address'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='phone'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder='Enter phone number' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {!isEdit && (
                <FormField
                  control={form.control}
                  name='password'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input
                          type='password'
                          placeholder='Enter password'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name='currency'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Currency</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select currency' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {currencyOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='role'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select role' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {roleOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='isActive'
                render={({ field }) => (
                  <FormItem className='flex flex-row items-center justify-between rounded-lg border p-4'>
                    <div className='space-y-0.5'>
                      <FormLabel className='text-base'>Active Status</FormLabel>
                      <div className='text-muted-foreground text-sm'>
                        Enable or disable user account
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <div className='flex gap-4'>
              <Button type='submit' disabled={isPending} className='flex-1'>
                {isPending
                  ? isEdit
                    ? 'Updating...'
                    : 'Creating...'
                  : isEdit
                    ? 'Update User'
                    : 'Create User'}
              </Button>
              <Button
                type='button'
                variant='outline'
                onClick={() => router.back()}
                disabled={isPending}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
