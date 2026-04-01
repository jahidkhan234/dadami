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
import { Textarea } from '@/components/ui/textarea';
import { createManualDeposit } from '@/lib/actions/deposit.actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { User } from '@prisma/client';
import { IconCreditCard, IconUser, IconWallet } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';

// Add agentId to schema
const depositFormSchema = z.object({
  userId: z.string().min(1, 'Please select a user'),
  agentId: z.string().min(1, 'Please select an agent'),
  amount: z.coerce
    .number()
    .positive('Amount must be positive')
    .min(0.01, 'Amount must be at least 0.01')
    .max(1000000, 'Amount cannot exceed 1,000,000'),
  description: z.string().optional(),
  paymentMethod: z.string().min(1, 'Please select a payment method'),
  referenceId: z.string().optional(),
  metadata: z.string().optional()
});

type DepositFormData = z.infer<typeof depositFormSchema>;

interface DepositFormProps {
  pageTitle: string;
  users?: User[];
}

const paymentMethods = [
  { label: 'Bank Transfer', value: 'bank_transfer' },
  { label: 'Cash Deposit', value: 'cash' },
  { label: 'Mobile Banking', value: 'mobile_banking' },
  { label: 'Credit Card', value: 'credit_card' },
  { label: 'Cryptocurrency', value: 'crypto' },
  { label: 'Manual Adjustment', value: 'manual' },
  { label: 'Promotional Credit', value: 'promo' },
  { label: 'Refund', value: 'refund' },
  { label: 'Other', value: 'other' }
];

export default function DepositForm({
  pageTitle,
  users = []
}: DepositFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<User | null>(null);
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [agentSearchTerm, setAgentSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState<User[]>(users);
  const [filteredAgents, setFilteredAgents] = useState<User[]>([]);

  // Filter users and agents
  useEffect(() => {
    if (!userSearchTerm) {
      setFilteredUsers(users);
    } else {
      setFilteredUsers(
        users.filter(
          (user) =>
            user.name.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
            user.username
              .toLowerCase()
              .includes(userSearchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(userSearchTerm.toLowerCase())
        )
      );
    }
  }, [userSearchTerm, users]);

  useEffect(() => {
    // Filter agents: role === 'AGENT'
    const agents = users.filter((u) => u.role === 'AGENT');
    if (!agentSearchTerm) {
      setFilteredAgents(agents);
    } else {
      setFilteredAgents(
        agents.filter(
          (user) =>
            user.name.toLowerCase().includes(agentSearchTerm.toLowerCase()) ||
            user.username
              .toLowerCase()
              .includes(agentSearchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(agentSearchTerm.toLowerCase())
        )
      );
    }
  }, [agentSearchTerm, users]);

  const form = useForm<DepositFormData>({
    resolver: zodResolver(depositFormSchema),
    defaultValues: {
      userId: '',
      agentId: '',
      amount: 0,
      description: '',
      paymentMethod: '',
      referenceId: '',
      metadata: ''
    }
  });

  // Update selected user/agent when userId/agentId changes
  useEffect(() => {
    const userId = form.watch('userId');
    const user = users.find((u) => u.id === userId);
    setSelectedUser(user || null);
  }, [form.watch('userId'), users]);

  useEffect(() => {
    const agentId = form.watch('agentId');
    const agent = users.find((u) => u.id === agentId);
    setSelectedAgent(agent || null);
  }, [form.watch('agentId'), users]);

  function onSubmit(values: DepositFormData) {
    startTransition(async () => {
      try {
        const formData = new FormData();

        Object.entries(values).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            formData.append(key, value.toString());
          }
        });

        const result = await createManualDeposit(formData);

        if (result.success) {
          toast.success('Deposit created successfully!');
          router.push('/dashboard/deposits');
          router.refresh();
        } else {
          toast.error(result.error || 'Failed to create deposit');
        }
      } catch (error) {
        console.error('Form submission error:', error);
        toast.error('Something went wrong');
      }
    });
  }

  const calculateFee = (amount: number, method: string) => {
    // Simple fee calculation logic
    switch (method) {
      case 'credit_card':
        return amount * 0.029; // 2.9%
      case 'mobile_banking':
        return Math.min(amount * 0.015, 50); // 1.5% max 50
      case 'bank_transfer':
        return 5; // Flat fee
      case 'crypto':
        return amount * 0.01; // 1%
      default:
        return 0;
    }
  };

  // Fix: Ensure watchedAmount is a number
  const watchedAmountRaw = form.watch('amount');
  const watchedAmount =
    typeof watchedAmountRaw === 'string'
      ? parseFloat(watchedAmountRaw)
      : watchedAmountRaw || 0;
  const watchedMethod = form.watch('paymentMethod');
  const estimatedFee = calculateFee(watchedAmount, watchedMethod);
  const netAmount = watchedAmount - estimatedFee;

  // Layout: 2-column grid for user/agent, 2-column for amount/payment, then details
  return (
    <div className='space-y-8'>
      <Card className='w-full'>
        <CardHeader>
          <CardTitle className='flex items-center gap-2 text-2xl font-bold'>
            <IconCreditCard className='h-6 w-6' />
            {pageTitle}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
              {/* User & Agent Selection */}
              <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
                {/* User */}
                <FormField
                  control={form.control}
                  name='userId'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='flex items-center gap-2'>
                        <IconUser className='h-4 w-4' />
                        Choose User
                      </FormLabel>
                      <div className='space-y-2'>
                        <Input
                          placeholder='Search users...'
                          value={userSearchTerm}
                          onChange={(e) => setUserSearchTerm(e.target.value)}
                          className='mb-2'
                        />
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select a user' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className='max-h-60'>
                            {filteredUsers.map((user) => (
                              <SelectItem key={user.id} value={user.id}>
                                <div className='flex flex-col'>
                                  <span className='font-medium'>
                                    {user.name}
                                  </span>
                                  <span className='text-muted-foreground text-sm'>
                                    @{user.username} • {user.email}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {/* Agent */}
                <FormField
                  control={form.control}
                  name='agentId'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='flex items-center gap-2'>
                        <IconUser className='h-4 w-4' />
                        Choose Agent
                      </FormLabel>
                      <div className='space-y-2'>
                        <Input
                          placeholder='Search agents...'
                          value={agentSearchTerm}
                          onChange={(e) => setAgentSearchTerm(e.target.value)}
                          className='mb-2'
                        />
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select an agent' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className='max-h-60'>
                            {filteredAgents.length === 0 && (
                              <div className='text-muted-foreground px-4 py-2 text-sm'>
                                No agents found
                              </div>
                            )}
                            {filteredAgents.map((agent) => (
                              <SelectItem key={agent.id} value={agent.id}>
                                <div className='flex flex-col'>
                                  <span className='font-medium'>
                                    {agent.name}
                                  </span>
                                  <span className='text-muted-foreground text-sm'>
                                    @{agent.username} • {agent.email}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Selected User/Agent Info */}
              <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
                {selectedUser && (
                  <Card className='bg-muted/50'>
                    <CardContent className='pt-4'>
                      <div className='space-y-2'>
                        <h4 className='font-medium'>Selected User</h4>
                        <div className='space-y-1 text-sm'>
                          <p>
                            <strong>Name:</strong> {selectedUser.name}
                          </p>
                          <p>
                            <strong>Username:</strong> @{selectedUser.username}
                          </p>
                          <p>
                            <strong>Email:</strong> {selectedUser.email}
                          </p>
                          <p>
                            <strong>Currency:</strong>{' '}
                            {selectedUser.currency || 'BDT'}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
                {selectedAgent && (
                  <Card className='bg-muted/50'>
                    <CardContent className='pt-4'>
                      <div className='space-y-2'>
                        <h4 className='font-medium'>Selected Agent</h4>
                        <div className='space-y-1 text-sm'>
                          <p>
                            <strong>Name:</strong> {selectedAgent.name}
                          </p>
                          <p>
                            <strong>Username:</strong> @{selectedAgent.username}
                          </p>
                          <p>
                            <strong>Email:</strong> {selectedAgent.email}
                          </p>
                          <p>
                            <strong>Currency:</strong>{' '}
                            {selectedAgent.currency || 'BDT'}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Amount & Payment */}
              <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
                <FormField
                  control={form.control}
                  name='amount'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className='flex items-center gap-2'>
                        <IconWallet className='h-4 w-4' />
                        Amount
                      </FormLabel>
                      <FormControl>
                        <Input
                          type='number'
                          step='0.01'
                          min='0.01'
                          max='1000000'
                          placeholder='Enter amount'
                          {...field}
                          value={field.value === 0 ? '' : field.value}
                          onChange={(e) => {
                            const val = e.target.value;
                            field.onChange(val === '' ? 0 : parseFloat(val));
                          }}
                        />
                      </FormControl>
                      <FormDescription>
                        Minimum: 0.01 • Maximum: 1,000,000
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='paymentMethod'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Method</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder='Select payment method' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {paymentMethods.map((method) => (
                            <SelectItem key={method.value} value={method.value}>
                              {method.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Fee Calculation Display */}
              {watchedAmount > 0 && watchedMethod && (
                <Card className='border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950/20'>
                  <CardContent className='pt-4'>
                    <div className='space-y-2 text-sm'>
                      <div className='flex justify-between'>
                        <span>Gross Amount:</span>
                        <span className='font-medium'>
                          {selectedUser?.currency === 'BDT' ? '৳' : '$'}
                          {Number.isFinite(watchedAmount)
                            ? watchedAmount.toFixed(2)
                            : '0.00'}
                        </span>
                      </div>
                      <div className='flex justify-between'>
                        <span>Estimated Fee:</span>
                        <span className='font-medium text-orange-600'>
                          -{selectedUser?.currency === 'BDT' ? '৳' : '$'}
                          {Number.isFinite(estimatedFee)
                            ? estimatedFee.toFixed(2)
                            : '0.00'}
                        </span>
                      </div>
                      <div className='flex justify-between border-t pt-2'>
                        <span className='font-medium'>Net Amount to User:</span>
                        <span className='font-bold text-green-600'>
                          {selectedUser?.currency === 'BDT' ? '৳' : '$'}
                          {Number.isFinite(netAmount)
                            ? netAmount.toFixed(2)
                            : '0.00'}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Reference, Metadata, Description */}
              <div className='grid grid-cols-1 gap-8 md:grid-cols-2'>
                <FormField
                  control={form.control}
                  name='referenceId'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference ID</FormLabel>
                      <FormControl>
                        <Input
                          placeholder='Transaction reference (optional)'
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        External transaction reference or ID
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='metadata'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Metadata (JSON)</FormLabel>
                      <FormControl>
                        <Input placeholder='{"key": "value"}' {...field} />
                      </FormControl>
                      <FormDescription>
                        Additional data in JSON format (optional)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name='description'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder='Deposit description or notes'
                        className='resize-none'
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Internal notes about this deposit
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Actions */}
              <div className='flex flex-col gap-4 md:flex-row'>
                <Button
                  type='submit'
                  disabled={isPending || !selectedUser || !selectedAgent}
                  className='flex-1'
                >
                  {isPending ? 'Creating...' : 'Create Deposit'}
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

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className='text-lg'>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => form.setValue('amount', 100)}
              disabled={isPending}
            >
              ৳100
            </Button>
            <Button
              variant='outline'
              size='sm'
              onClick={() => form.setValue('amount', 500)}
              disabled={isPending}
            >
              ৳500
            </Button>
            <Button
              variant='outline'
              size='sm'
              onClick={() => form.setValue('amount', 1000)}
              disabled={isPending}
            >
              ৳1,000
            </Button>
            <Button
              variant='outline'
              size='sm'
              onClick={() => form.setValue('amount', 5000)}
              disabled={isPending}
            >
              ৳5,000
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
