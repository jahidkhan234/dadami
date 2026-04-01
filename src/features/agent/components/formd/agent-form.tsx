'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

interface AgentFormProps {
  initialData?: any;
  isEdit?: boolean;
}

export default function AgentForm({
  initialData,
  isEdit = false
}: AgentFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    username: initialData?.username || '',
    email: initialData?.email || '',
    phone: initialData?.phone || '',
    password: '',
    currency: initialData?.currency || 'BDT',
    depositBps: initialData?.agentProfile?.depositBps || 0,
    withdrawalBps: initialData?.agentProfile?.withdrawalBps || 0,
    isActive: initialData?.isActive !== false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.username || !formData.email) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!isEdit && !formData.password) {
      toast.error('Password is required for new agents');
      return;
    }

    setLoading(true);
    try {
      const formDataObj = new FormData();
      formDataObj.append('name', formData.name);
      formDataObj.append('username', formData.username);
      formDataObj.append('email', formData.email);
      formDataObj.append('phone', formData.phone);
      formDataObj.append('password', formData.password);
      formDataObj.append('currency', formData.currency);
      formDataObj.append('depositBps', formData.depositBps.toString());
      formDataObj.append('withdrawalBps', formData.withdrawalBps.toString());
      formDataObj.append('isActive', formData.isActive.toString());

      if (!isEdit) {
        const { createAgentAction } = await import(
          '@/lib/actions/agent.actions'
        );
        const result = await createAgentAction(formDataObj);
        if (result.success) {
          toast.success('Agent created successfully');
          router.push('/dashboard/agents');
        } else {
          toast.error(result.error || 'Failed to create agent');
        }
      } else {
        const { updateAgentAction } = await import(
          '@/lib/actions/agent.actions'
        );
        const result = await updateAgentAction(initialData.id, formDataObj);
        if (result.success) {
          toast.success('Agent updated successfully');
          router.push('/dashboard/agents');
        } else {
          toast.error(result.error || 'Failed to update agent');
        }
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (
    field: string,
    value: string | number | boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
          <CardDescription>Enter the agent's basic details</CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <Label htmlFor='name'>Full Name *</Label>
              <Input
                id='name'
                placeholder='Enter full name'
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='username'>Username *</Label>
              <Input
                id='username'
                placeholder='Enter username'
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                required
              />
            </div>
          </div>

          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <Label htmlFor='email'>Email *</Label>
              <Input
                id='email'
                type='email'
                placeholder='Enter email address'
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                required
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='phone'>Phone</Label>
              <Input
                id='phone'
                placeholder='Enter phone number'
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
              />
            </div>
          </div>

          {!isEdit && (
            <div className='space-y-2'>
              <Label htmlFor='password'>Password *</Label>
              <Input
                id='password'
                type='password'
                placeholder='Enter password'
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                required={!isEdit}
              />
            </div>
          )}

          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <Label htmlFor='currency'>Currency</Label>
              <Select
                value={formData.currency}
                onValueChange={(value) => handleInputChange('currency', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder='Select currency' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='BDT'>BDT (৳)</SelectItem>
                  <SelectItem value='USD'>USD ($)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Commission Settings</CardTitle>
          <CardDescription>
            Configure commission rates for deposits and withdrawals
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <Label htmlFor='depositBps'>
                Deposit Commission (Basis Points)
              </Label>
              <Input
                id='depositBps'
                type='number'
                placeholder='0'
                min='0'
                max='1000'
                value={formData.depositBps}
                onChange={(e) =>
                  handleInputChange('depositBps', parseInt(e.target.value) || 0)
                }
              />
              <p className='text-muted-foreground text-xs'>
                100 basis points = 1% commission
              </p>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='withdrawalBps'>
                Withdrawal Commission (Basis Points)
              </Label>
              <Input
                id='withdrawalBps'
                type='number'
                placeholder='0'
                min='0'
                max='1000'
                value={formData.withdrawalBps}
                onChange={(e) =>
                  handleInputChange(
                    'withdrawalBps',
                    parseInt(e.target.value) || 0
                  )
                }
              />
              <p className='text-muted-foreground text-xs'>
                100 basis points = 1% commission
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Status</CardTitle>
          <CardDescription>Control the agent's account status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className='flex items-center space-x-2'>
            <Switch
              id='isActive'
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                handleInputChange('isActive', checked)
              }
            />
            <Label htmlFor='isActive'>Active Account</Label>
          </div>
          <p className='text-muted-foreground mt-2 text-xs'>
            Inactive agents cannot perform operations
          </p>
        </CardContent>
      </Card>

      <div className='flex gap-2'>
        <Button type='submit' disabled={loading} className='flex-1'>
          {loading ? 'Processing...' : isEdit ? 'Update Agent' : 'Create Agent'}
        </Button>
        <Button
          type='button'
          variant='outline'
          onClick={() => router.push('/dashboard/agents')}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
