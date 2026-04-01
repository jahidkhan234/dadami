'use client';

import { ImageUploader } from '@/components/image-uploader';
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
import { Textarea } from '@/components/ui/textarea';
import {
  getAgentById,
  updateAgentSelfAction
} from '@/lib/actions/agent.actions';
import { KycStatus } from '@prisma/client';
import {
  IconBuildingBank,
  IconId,
  IconRestore,
  IconUser
} from '@tabler/icons-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface AgentProfileFormProps {
  agentId: string;
}

interface AgentProfile {
  id: string;
  fullName: string | null;
  dateOfBirth: string | null;
  nidNumber: string | null;
  nidFrontImage: string | null;
  nidBackImage: string | null;
  selfieImage: string | null;
  city: string | null;
  address: string | null;
  country: string | null;
  telegram: string | null;
  whatsapp: string | null;
  kycStatus: KycStatus;
  isActive: boolean;
  depositBps: number;
  withdrawalBps: number;
}

export default function AgentProfileForm({ agentId }: AgentProfileFormProps) {
  const [profile, setProfile] = useState<AgentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    nidNumber: '',
    city: '',
    address: '',
    country: 'Bangladesh',
    telegram: '',
    whatsapp: '',
    nidFrontImage: '',
    nidBackImage: '',
    selfieImage: ''
  });

  useEffect(() => {
    fetchProfile();
  }, [agentId]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const result = await getAgentById(agentId);
      if (result.success && result.agent?.agentProfile) {
        const profileData = result.agent.agentProfile;
        setProfile(profileData);
        setFormData({
          fullName: profileData.fullName || '',
          dateOfBirth: profileData.dateOfBirth || '',
          nidNumber: profileData.nidNumber || '',
          city: profileData.city || '',
          address: profileData.address || '',
          country: profileData.country || 'Bangladesh',
          telegram: profileData.telegram || '',
          whatsapp: profileData.whatsapp || '',
          nidFrontImage: profileData.nidFrontImage || '',
          nidBackImage: profileData.nidBackImage || '',
          selfieImage: profileData.selfieImage || ''
        });
      }
    } catch (error) {
      toast.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Here you would implement the actual update logic
      // For now, we'll just show a success message
      console.log('Updated profile data:', { formData });
      const result = await updateAgentSelfAction(agentId, formData);
      console.log('Update result:', result);
      if (result.success) {
        toast.success('Profile updated successfully');
        await fetchProfile();
      }
      // Refresh the profile data
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const getKycStatusColor = (status: KycStatus) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'EXPIRED':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // if (loading) {
  //   return (
  //     <div className='flex items-center justify-center py-8'>
  //       <div className='text-center'>
  //         <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600'></div>
  //         <p className='text-gray-600'>Loading profile...</p>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className='space-y-6'>
      {/* KYC Status */}
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <IconId className='h-5 w-5' />
            KYC Status{' '}
            {loading && (
              <samp>
                <IconRestore className='ml-2 inline-block h-4 w-4 animate-spin' />
              </samp>
            )}
          </CardTitle>
          <CardDescription>
            Your Know Your Customer verification status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-sm font-medium'>Verification Status</p>
              <p className='text-sm text-gray-500'>
                {profile?.kycStatus === 'APPROVED'
                  ? 'Your account is fully verified'
                  : profile?.kycStatus === 'PENDING'
                    ? 'Your verification is under review'
                    : profile?.kycStatus === 'REJECTED'
                      ? 'Your verification was rejected'
                      : 'Please complete your KYC verification'}
              </p>
            </div>
            <div
              className={`rounded-full px-3 py-1 text-sm font-medium ${getKycStatusColor(profile?.kycStatus || 'NOT_STARTED')}`}
            >
              {profile?.kycStatus?.toLowerCase()}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Profile Form */}
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <IconUser className='h-5 w-5' />
              Personal Information
            </CardTitle>
            <CardDescription>
              Update your personal details and contact information
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='fullName'>Full Name *</Label>
                <Input
                  id='fullName'
                  value={formData.fullName}
                  onChange={(e) =>
                    handleInputChange('fullName', e.target.value)
                  }
                  placeholder='Enter your full name'
                  required
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='dateOfBirth'>Date of Birth</Label>
                <Input
                  id='dateOfBirth'
                  type='date'
                  value={formData.dateOfBirth}
                  onChange={(e) =>
                    handleInputChange('dateOfBirth', e.target.value)
                  }
                />
              </div>
            </div>

            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <Label htmlFor='nidNumber'>NID Number</Label>
                <Input
                  id='nidNumber'
                  value={formData.nidNumber}
                  onChange={(e) =>
                    handleInputChange('nidNumber', e.target.value)
                  }
                  placeholder='Enter your NID number'
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='city'>City</Label>
                <Input
                  id='city'
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  placeholder='Enter your city'
                />
              </div>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='address'>Address</Label>
              <Textarea
                id='address'
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder='Enter your full address'
                rows={3}
              />
            </div>

            <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>
              <div className='space-y-2'>
                <Label htmlFor='country'>Country</Label>
                <Select
                  value={formData.country}
                  onValueChange={(value) => handleInputChange('country', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='Bangladesh'>Bangladesh</SelectItem>
                    <SelectItem value='India'>India</SelectItem>
                    <SelectItem value='Pakistan'>Pakistan</SelectItem>
                    <SelectItem value='Other'>Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-2'>
                <Label htmlFor='telegram'>Telegram</Label>
                <Input
                  id='telegram'
                  value={formData.telegram}
                  onChange={(e) =>
                    handleInputChange('telegram', e.target.value)
                  }
                  placeholder='@username'
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='whatsapp'>WhatsApp</Label>
                <Input
                  id='whatsapp'
                  value={formData.whatsapp}
                  onChange={(e) =>
                    handleInputChange('whatsapp', e.target.value)
                  }
                  placeholder='+880 1XXX XXX XXX'
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* KYC Documents */}
        <Card className='mt-6'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <IconBuildingBank className='h-5 w-5' />
              KYC Documents
            </CardTitle>
            <CardDescription>
              Upload required documents for verification
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='grid grid-cols-1 gap-6 sm:grid-cols-3'>
              {/* NID Front */}
              <div className='space-y-2'>
                <Label>NID Front Side</Label>
                {formData.nidFrontImage === '' ? (
                  <ImageUploader
                    title='Upload NID front'
                    onUpload={(url) => (formData.nidFrontImage = url)}
                  />
                ) : (
                  <div className='rounded-lg border-2 border-dashed border-green-500 bg-green-50 p-2 dark:bg-green-950/20'>
                    <Image
                      src={formData.nidFrontImage}
                      alt='NID Front'
                      width={700}
                      height={400}
                      className='aspect-video w-full object-cover'
                    />
                  </div>
                )}
              </div>

              {/* NID Back */}
              <div className='space-y-2'>
                <Label>NID Back Side</Label>
                {formData.nidBackImage === '' ? (
                  <ImageUploader
                    title='Upload NID back'
                    onUpload={(url) => (formData.nidBackImage = url)}
                  />
                ) : (
                  <div className='rounded-lg border-2 border-dashed border-green-500 bg-green-50 p-2 dark:bg-green-950/20'>
                    <Image
                      src={formData.nidBackImage}
                      alt='NID Back'
                      width={700}
                      height={400}
                      className='aspect-video w-full object-cover'
                    />
                  </div>
                )}
              </div>

              {/* Selfie */}
              <div className='space-y-2'>
                <Label>Selfie with NID</Label>
                {formData.selfieImage === '' ? (
                  <ImageUploader
                    title='Upload Selfie with NID'
                    onUpload={(url) => (formData.selfieImage = url)}
                  />
                ) : (
                  <div className='rounded-lg border-2 border-dashed border-green-500 bg-green-50 p-2 dark:bg-green-950/20'>
                    <Image
                      src={formData.selfieImage}
                      alt='Selfie with NID'
                      width={700}
                      height={400}
                      className='aspect-video w-full object-cover'
                    />
                  </div>
                )}
              </div>
            </div>

            <div className='rounded-lg border border-blue-200 bg-blue-50 p-4'>
              <h4 className='mb-2 text-sm font-medium text-blue-800'>
                Document Requirements:
              </h4>
              <ul className='space-y-1 text-sm text-blue-700'>
                <li>• NID must be clearly visible and not expired</li>
                <li>• Selfie should show your face clearly with the NID</li>
                <li>• All documents should be in JPG, PNG, or PDF format</li>
                <li>• Maximum file size: 5MB per document</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Commission Info */}
        <Card className='mt-6'>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <IconBuildingBank className='h-5 w-5' />
              Commission Information
            </CardTitle>
            <CardDescription>
              Your current commission rates (managed by admin)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <Label>Deposit Commission Rate</Label>
                <div className='text-2xl font-bold text-green-600'>
                  {(profile?.depositBps || 0) / 100}%
                </div>
                <p className='text-sm text-gray-500'>
                  Earned on each deposit processed
                </p>
              </div>
              <div className='space-y-2'>
                <Label>Withdrawal Commission Rate</Label>
                <div className='text-2xl font-bold text-blue-600'>
                  {(profile?.withdrawalBps || 0) / 100}%
                </div>
                <p className='text-sm text-gray-500'>
                  Earned on each withdrawal processed
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className='mt-6 flex justify-end'>
          <Button type='submit' disabled={saving}>
            {saving ? 'Saving...' : 'Update Profile'}
          </Button>
        </div>
      </form>
    </div>
  );
}
