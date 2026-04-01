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
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

import { ChevronDown, ChevronUp, Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { createDeviceAdmin } from '@/lib/actions/payout.actions';

// ---------------------------
// SCHEMA
// ---------------------------
const formSchema = z.object({
  name: z.string().min(2, 'Device name is required'),
  email: z.string().email('Invalid email address'),
  device_name: z.string().optional(),
  location: z.string().optional(),
  ip_address: z.string().optional(),
  imei: z.string().optional(),
  mac_address: z.string().optional(),
  agent_id: z.string().optional()
});

type FormValues = z.infer<typeof formSchema>;

type AgentOption = {
  id: string;
  name: string;
};

type CreateDeviceDialogProps = {
  agents: AgentOption[];
};

// ---------------------------
// COMPONENT
// ---------------------------
export function CreateDeviceDialog({ agents }: CreateDeviceDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOptional, setShowOptional] = useState(false);
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      device_name: '',
      location: '',
      ip_address: '',
      imei: '',
      mac_address: '',
      agent_id: ''
    }
  });

  // ---------------------------
  // SUBMIT HANDLER
  // ---------------------------
  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const result = await createDeviceAdmin(values);
      if (!result.success || !result.device) {
        toast.error(result.error ?? 'Failed to create device');
        return;
      }
      toast.success('Device created successfully', {
        description: `ID: ${result.device.id}\nToken: ${result.device.tokenHash}`
      });
      setOpen(false);
      form.reset({
        name: '',
        email: '',
        device_name: '',
        location: '',
        ip_address: '',
        imei: '',
        mac_address: '',
        agent_id: ''
      });
      router.refresh();
    } catch (error) {
      console.error('Create device error:', error);
      toast.error('An error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className='mr-2 h-4 w-4' />
          Add Device
        </Button>
      </DialogTrigger>

      <DialogContent className='sm:max-w-[520px]'>
        <DialogHeader>
          <DialogTitle>Create SMS Reader Device</DialogTitle>
          <DialogDescription>
            Register a new device to read and forward payment SMS
          </DialogDescription>
        </DialogHeader>

        {/* Correct Custom Form Usage */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Device Name</FormLabel>
                  <FormControl>
                    <Input placeholder='Warehouse Android Phone' {...field} />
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
                  <FormLabel>Contact Email</FormLabel>
                  <FormControl>
                    <Input
                      type='email'
                      placeholder='device@example.com'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Collapsible
              open={showOptional}
              onOpenChange={setShowOptional}
              className='space-y-4'
            >
              <CollapsibleTrigger asChild>
                <Button
                  type='button'
                  variant='ghost'
                  className='flex w-full items-center justify-between px-0'
                >
                  <span className='text-sm font-semibold'>
                    Optional details
                  </span>
                  {showOptional ? (
                    <ChevronUp className='h-4 w-4' />
                  ) : (
                    <ChevronDown className='h-4 w-4' />
                  )}
                </Button>
              </CollapsibleTrigger>

              <CollapsibleContent className='space-y-4'>
                <div className='grid gap-4 md:grid-cols-2'>
                  <FormField
                    control={form.control}
                    name='device_name'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Device Model/Name</FormLabel>
                        <FormControl>
                          <Input placeholder='Samsung A54' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='location'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input placeholder='Dhaka HQ' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className='grid gap-4 md:grid-cols-2'>
                  <FormField
                    control={form.control}
                    name='ip_address'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>IP Address</FormLabel>
                        <FormControl>
                          <Input placeholder='192.168.0.10' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name='imei'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>IMEI</FormLabel>
                        <FormControl>
                          <Input placeholder='Optional' {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name='mac_address'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>MAC Address</FormLabel>
                      <FormControl>
                        <Input placeholder='Optional' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='agent_id'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Agent ID</FormLabel>
                      {/* Select agent from dropdown */}
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className='w-full'>
                            <SelectValue placeholder='Select an agent' />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {agents.length > 0 ? (
                            agents.map((agent) => (
                              <SelectItem key={agent.id} value={agent.id}>
                                {agent.name || 'Unnamed agent'}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem disabled value='no-agents'>
                              No active agents found
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      {agents.length === 0 && (
                        <p className='text-muted-foreground text-xs'>
                          Please activate an agent before assigning devices.
                        </p>
                      )}
                    </FormItem>
                  )}
                />
              </CollapsibleContent>
            </Collapsible>

            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>

              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting && (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                )}
                {isSubmitting ? 'Creating...' : 'Create Device'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
