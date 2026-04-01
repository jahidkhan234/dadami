'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  assignWithdrawalToAgent,
  getAvailableAgents
} from '@/lib/actions/withdrawal.actions';
import { WithdrawalStatus } from '@prisma/client';
import { zodResolver } from '@hookform/resolvers/zod';
import { IconLoader2, IconUserCheck } from '@tabler/icons-react';
import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

const AssignAgentSchema = z.object({
  agentId: z.string().min(1, 'Please select an agent'),
  notes: z.string().optional()
});

interface Agent {
  id: string;
  name: string | null;
  username: string | null;
  agentProfile: {
    agentWallet: {
      principalBalance: number;
      commissionBalance: number;
    } | null;
  } | null;
  _count: {
    assignedWithdrawals: number;
  };
}

interface AssignAgentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  withdrawalId: string;
  withdrawalAmount: number;
  onSuccess: () => void;
  currentAgentId?: string;
  currentAgentName?: string | null;
  currentStatus?: WithdrawalStatus;
}

export function AssignAgentDialog({
  open,
  onOpenChange,
  withdrawalId,
  withdrawalAmount,
  onSuccess,
  currentAgentId,
  currentAgentName,
  currentStatus
}: AssignAgentDialogProps) {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [agentsLoaded, setAgentsLoaded] = useState(false);

  const form = useForm<z.infer<typeof AssignAgentSchema>>({
    resolver: zodResolver(AssignAgentSchema),
    defaultValues: {
      agentId: '',
      notes: ''
    }
  });

  const loadAgents = useCallback(async () => {
    if (loading || agentsLoaded) return;

    setLoading(true);
    try {
      const result = await getAvailableAgents();
      if (result.success && result.data) {
        setAgents(result.data);
        setAgentsLoaded(true);
      } else {
        toast.error('Failed to load agents');
      }
    } catch (error) {
      toast.error('Failed to load agents');
    } finally {
      setLoading(false);
    }
  }, [loading, agentsLoaded]);

  // Load agents when dialog opens
  useEffect(() => {
    if (open && !agentsLoaded) {
      loadAgents();
    }
  }, [open, agentsLoaded, loadAgents]);

  const handleOpenChange = (open: boolean) => {
    onOpenChange(open);
    if (open) {
      form.reset({
        agentId: currentAgentId || '',
        notes: ''
      });
    } else {
      // Reset form and agents state when closing
      form.reset();
      setAgents([]);
      setAgentsLoaded(false);
    }
  };

  const onSubmit = async (data: z.infer<typeof AssignAgentSchema>) => {
    setSubmitting(true);
    try {
      const result = await assignWithdrawalToAgent({
        withdrawalId,
        agentId: data.agentId,
        notes: data.notes
      });

      if (result.success) {
        toast.success('Withdrawal assigned successfully');
        onSuccess();
        onOpenChange(false);
        form.reset();
      } else {
        toast.error(result.error || 'Failed to assign withdrawal');
      }
    } catch (error) {
      toast.error('Failed to assign withdrawal');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedAgent = agents.find(
    (agent) => agent.id === form.watch('agentId')
  );

  const isReassign = currentStatus === WithdrawalStatus.ASSIGNED;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className='sm:max-w-md'>
        <DialogHeader>
          <DialogTitle className='flex items-center space-x-2'>
            <IconUserCheck className='h-5 w-5' />
            <span>{isReassign ? 'Change Assigned Agent' : 'Assign Agent'}</span>
          </DialogTitle>
          <DialogDescription>
            {isReassign
              ? 'Select a different agent to handle this withdrawal request.'
              : 'Assign this withdrawal to an available agent for processing.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            {isReassign && currentAgentId && (
              <div className='space-y-1 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-900'>
                <div className='font-medium'>Currently assigned agent</div>
                <div>
                  {currentAgentName || 'Unnamed agent'}{' '}
                  <Badge variant='outline' className='ml-2 text-xs'>
                    #{currentAgentId.slice(-6)}
                  </Badge>
                </div>
                <div>
                  Reassign to move this request back to the queue of another
                  agent.
                </div>
              </div>
            )}

            {/* Withdrawal Info */}
            <div className='bg-muted rounded-lg p-3'>
              <div className='text-sm font-medium'>Withdrawal Details</div>
              <div className='text-muted-foreground text-sm'>
                Amount:{' '}
                <span className='font-medium'>
                  ৳{withdrawalAmount.toLocaleString()}
                </span>
              </div>
              <div className='text-muted-foreground text-sm'>
                ID: <span className='font-mono'>{withdrawalId.slice(-8)}</span>
              </div>
            </div>

            {/* Agent Selection */}
            <FormField
              control={form.control}
              name='agentId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Agent</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={loading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            loading ? 'Loading agents...' : 'Choose an agent'
                          }
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {agents.map((agent) => (
                        <SelectItem key={agent.id} value={agent.id}>
                          <div className='flex w-full items-center justify-between'>
                            <div className='flex flex-col'>
                              <span className='font-medium'>
                                {agent.name || agent.username}
                              </span>
                              <span className='text-muted-foreground text-sm'>
                                {agent._count.assignedWithdrawals} active
                                assignments
                              </span>
                            </div>
                            <div className='ml-2 flex space-x-1'>
                              <Badge variant='outline' className='text-xs'>
                                ৳
                                {agent.agentProfile?.agentWallet?.principalBalance.toLocaleString() ||
                                  0}
                              </Badge>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Select an agent with sufficient balance to process this
                    withdrawal.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Agent Details */}
            {selectedAgent && (
              <div className='space-y-2 rounded-lg bg-blue-50 p-3'>
                <div className='text-sm font-medium text-blue-900'>
                  Agent Details
                </div>
                <div className='grid grid-cols-2 gap-2 text-sm'>
                  <div>
                    <span className='text-blue-700'>Principal Balance:</span>
                    <div className='font-medium'>
                      ৳
                      {selectedAgent.agentProfile?.agentWallet?.principalBalance.toLocaleString() ||
                        0}
                    </div>
                  </div>
                  <div>
                    <span className='text-blue-700'>Commission Balance:</span>
                    <div className='font-medium'>
                      ৳
                      {selectedAgent.agentProfile?.agentWallet?.commissionBalance.toLocaleString() ||
                        0}
                    </div>
                  </div>
                  <div>
                    <span className='text-blue-700'>Active Assignments:</span>
                    <div className='font-medium'>
                      {selectedAgent._count.assignedWithdrawals}
                    </div>
                  </div>
                  <div>
                    <span className='text-blue-700'>Available Balance:</span>
                    <div className='font-medium'>
                      ৳
                      {(
                        (selectedAgent.agentProfile?.agentWallet
                          ?.principalBalance || 0) - withdrawalAmount
                      ).toLocaleString()}
                    </div>
                  </div>
                </div>
                {(selectedAgent.agentProfile?.agentWallet?.principalBalance ||
                  0) < withdrawalAmount && (
                  <div className='text-sm font-medium text-red-600'>
                    ⚠️ Insufficient balance for this withdrawal
                  </div>
                )}
              </div>
            )}

            {/* Notes */}
            <FormField
              control={form.control}
              name='notes'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (Optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Add any notes for the agent...'
                      className='resize-none'
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Internal notes that will be visible to the assigned agent.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => onOpenChange(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={
                  submitting ||
                  !selectedAgent ||
                  !selectedAgent.agentProfile?.agentWallet ||
                  selectedAgent.agentProfile.agentWallet.principalBalance <
                    withdrawalAmount
                }
              >
                {submitting ? (
                  <>
                    <IconLoader2 className='mr-2 h-4 w-4 animate-spin' />
                    {isReassign ? 'Updating...' : 'Assigning...'}
                  </>
                ) : (
                  <>
                    <IconUserCheck className='mr-2 h-4 w-4' />
                    {isReassign ? 'Change Agent' : 'Assign Agent'}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
