import PageContainer from '@/components/layout/page-container';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Heading } from '@/components/ui/heading';
import type { AgentWithProfile } from '@/features/agent/components/agent-tables/columns';
import { getAgentById } from '@/lib/actions/agent.actions';
import { hasRole } from '@/lib/utils/roles';
import { KycStatus, UserRole } from '@prisma/client';
import {
  IconCalendar,
  IconCreditCard,
  IconCurrencyDollar,
  IconEdit,
  IconShield,
  IconTrendingUp,
  IconUser,
  IconWallet
} from '@tabler/icons-react';
import { auth } from 'auth';
import Image from 'next/image';
import Link from 'next/link';
import { redirect } from 'next/navigation';

type AgentPageProps = {
  params: Promise<{
    agentId: string;
  }>;
};

export default async function AgentPage({ params }: AgentPageProps) {
  const { agentId } = await params;

  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string };

  // Only allow ADMIN and SUPER_ADMIN to view agent details
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  const result = await getAgentById(agentId);
  if (!result.success) {
    redirect('/dashboard/agents');
  }

  const { agentProfile, ...agent } = result.agent as AgentWithProfile;

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6'>
        <div className='from-background to-muted/30 flex items-start justify-between rounded-xl border bg-gradient-to-r p-6'>
          <div className='space-y-2'>
            <div className='flex items-center gap-3'>
              <div className='bg-primary/10 rounded-lg p-2'>
                {agentProfile?.selfieImage ? (
                  <Image
                    src={agentProfile.selfieImage}
                    alt='Selfie'
                    className='h-14 w-14 rounded-full object-cover'
                    width={56}
                    height={56}
                  />
                ) : (
                  <IconUser className='text-primary h-6 w-6' />
                )}
              </div>
              <div>
                <Heading
                  title={agent?.name}
                  description={`@${agent.username} • ${agent.email}`}
                />
                <div className='mt-1 flex items-center gap-2'>
                  <Badge
                    variant={agent.isActive ? 'default' : 'secondary'}
                    className='text-xs'
                  >
                    {agent.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <Badge variant='outline' className='text-xs capitalize'>
                    {agentProfile?.kycStatus?.toLowerCase() || 'Pending KYC'}
                  </Badge>
                </div>
              </div>
            </div>
          </div>
          <div className='flex gap-3'>
            <Link href={`/dashboard/agents/${agent?.id}/wallet`}>
              <Button variant='outline' size='sm' className='gap-2'>
                <IconWallet className='h-4 w-4' />
                Manage Wallet
              </Button>
            </Link>
            <Link href={`/dashboard/agents/${agentProfile?.id}/top-ups`}>
              <Button variant='outline' size='sm' className='gap-2'>
                <IconCreditCard className='h-4 w-4' />
                Top-up Requests
              </Button>
            </Link>
            <Link href={`/dashboard/agents/${agentProfile?.id}/edit`}>
              <Button size='sm' className='gap-2'>
                <IconEdit className='h-4 w-4' />
                Edit Agent
              </Button>
            </Link>
          </div>
        </div>

        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          {/* Wallet Information - Featured Card */}
          <Card className='border-accent/20 from-accent/5 to-accent/10 border-2 bg-gradient-to-br lg:col-span-1'>
            <CardHeader className='pb-3'>
              <CardTitle className='flex items-center gap-2 text-lg'>
                <IconCurrencyDollar className='h-5 w-5 text-blue-600' />
                Wallet Balance
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='py-4 text-center'>
                <div className='text-foreground mb-1 text-3xl font-bold'>
                  {agentProfile?.agentWallet ? (
                    <>
                      {agent.currency === 'BDT'
                        ? '৳'
                        : agent.currency === 'USD'
                          ? '$'
                          : ''}
                      {agentProfile?.agentWallet?.principalBalance.toLocaleString(
                        undefined,
                        {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        }
                      )}
                    </>
                  ) : (
                    'No wallet'
                  )}
                </div>
                <p className='text-muted-foreground text-sm'>
                  Available Balance
                </p>
              </div>
              <div className='flex items-center justify-between border-t pt-2'>
                <span className='text-muted-foreground text-sm'>Status:</span>
                <Badge
                  variant={
                    agentProfile?.agentWallet?.status === 'ACTIVE'
                      ? 'default'
                      : 'secondary'
                  }
                  className='text-xs'
                >
                  {agentProfile?.agentWallet?.status || 'N/A'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Commission Information */}

          <Card className='lg:col-span-1'>
            <CardHeader className='pb-3'>
              <CardTitle className='flex items-center gap-2 text-lg'>
                <IconTrendingUp className='text-chart-3 h-5 w-5' />
                Commission Rates
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-3'>
                <div className='bg-muted/50 flex items-center justify-between rounded-lg p-3'>
                  <span className='text-sm font-medium'>
                    Deposit Commission
                  </span>
                  <span className='text-chart-3 text-lg font-bold'>
                    {(agentProfile?.depositBps || 0) / 100}%
                  </span>
                </div>
                <div className='bg-muted/50 flex items-center justify-between rounded-lg p-3'>
                  <span className='text-sm font-medium'>
                    Withdrawal Commission
                  </span>
                  <span className='text-chart-2 text-lg font-bold'>
                    {(agentProfile?.withdrawalBps || 0) / 100}%
                  </span>
                </div>
              </div>
              <div className='flex items-center justify-between border-t pt-2'>
                <span className='text-muted-foreground text-sm'>
                  Profile Status:
                </span>
                <Badge
                  variant={agentProfile?.isActive ? 'default' : 'secondary'}
                  className='text-xs'
                >
                  {agentProfile?.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* KYC & Security */}
          <Card className='lg:col-span-1'>
            <CardHeader className='pb-3'>
              <CardTitle className='flex items-center gap-2 text-lg'>
                <IconShield className='text-chart-1 h-5 w-5' />
                Security & Compliance
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='py-4 text-center'>
                <div className='bg-chart-1/10 mb-3 inline-flex h-16 w-16 items-center justify-center rounded-full'>
                  <IconShield className='text-chart-1 h-8 w-8' />
                </div>
                <div>
                  <Badge
                    variant='outline'
                    className={`text-sm capitalize ${
                      agentProfile?.kycStatus === KycStatus.APPROVED
                        ? 'border-chart-3 text-chart-3'
                        : 'border-chart-5 text-chart-5'
                    }`}
                  >
                    {agentProfile?.kycStatus?.toLowerCase() || 'Pending'}
                  </Badge>
                </div>
                <p className='text-muted-foreground mt-1 text-xs'>KYC Status</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Agent Information */}
        <Card className='border-accent/20 from-accent/5 to-accent/10 border-2 bg-gradient-to-br lg:col-span-1'>
          <CardHeader className='pb-3'>
            <CardTitle className='flex items-center gap-2 text-lg'>
              <IconUser className='h-5 w-5 text-black' />
              Agent Update Information
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='grid grid-cols-1 gap-3 space-y-2 md:grid-cols-3'>
              <div className='flex flex-col'>
                <span className='text-muted-foreground text-sm'>Full Name</span>
                <span className='font-medium'>
                  {agentProfile?.fullName || agent.name}
                </span>
              </div>
              <div className='flex flex-col'>
                <span className='text-muted-foreground text-sm'>
                  Date of Birth
                </span>
                <span className='font-medium'>
                  {agentProfile?.dateOfBirth
                    ? new Date(agentProfile.dateOfBirth).toLocaleDateString()
                    : 'Not provided'}
                </span>
              </div>
              <div className='flex flex-col'>
                <span className='text-muted-foreground text-sm'>
                  National ID
                </span>
                <span className='font-medium'>
                  {agentProfile?.nidNumber || 'Not provided'}
                </span>
              </div>
              <div className='flex flex-col'>
                <span className='text-muted-foreground text-sm'>Location</span>
                <span className='font-medium'>
                  {agentProfile?.city && agentProfile?.country
                    ? `${agentProfile.city}, ${agentProfile.country}`
                    : 'Not provided'}
                </span>
              </div>
              <div className='flex flex-col'>
                <span className='text-muted-foreground text-sm'>Address</span>
                <span className='font-medium'>
                  {agentProfile?.address || 'Not provided'}
                </span>
              </div>
              <div className='flex flex-col'>
                <span className='text-muted-foreground text-sm'>
                  Contact Channels
                </span>
                <div className='mt-1 flex gap-2'>
                  {agentProfile?.telegram && (
                    <Badge variant='outline'>
                      Telegram: {agentProfile.telegram}
                    </Badge>
                  )}
                  {agentProfile?.whatsapp && (
                    <Badge variant='outline'>
                      WhatsApp: {agentProfile.whatsapp}
                    </Badge>
                  )}
                  {!agentProfile?.telegram &&
                    !agentProfile?.whatsapp &&
                    'Not provided'}
                </div>
              </div>
              <div className='col-span-1 md:col-span-3'>
                <span className='text-muted-foreground mb-2 block text-sm'>
                  NID Images
                </span>
                <div className='grid h-full grid-cols-1 gap-4 sm:grid-cols-2'>
                  <div className='bg-muted/30 overflow-hidden rounded-lg border'>
                    <div className='text-muted-foreground p-2 text-center text-xs'>
                      Front Side / Back Side
                    </div>
                    <div className='flex h-48 items-center justify-center bg-black/5 p-4'>
                      <Image
                        src={agentProfile?.nidFrontImage || '/placeholder.png'}
                        alt='NID Front Image'
                        className='aspect-video object-contain'
                        width={300}
                        height={200}
                      />
                      <Image
                        src={agentProfile?.nidBackImage || '/placeholder.png'}
                        alt='NID Back Image'
                        className='aspect-video object-contain'
                        width={300}
                        height={200}
                      />
                    </div>
                  </div>
                  <div className='bg-muted/30 overflow-hidden rounded-lg border'>
                    <div className='text-muted-foreground p-2 text-center text-xs'>
                      Selfie Image
                    </div>
                    <div className='bg-black/5'>
                      <Image
                        src={agentProfile?.selfieImage || '/placeholder.png'}
                        alt='Selfie Image'
                        className='aspect-square rounded-full object-cover object-center p-4'
                        width={200}
                        height={200}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <IconUser className='h-5 w-5' />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='grid grid-cols-1 gap-3'>
                <div className='flex items-center justify-between py-2'>
                  <span className='text-muted-foreground text-sm'>
                    Full Name
                  </span>
                  <span className='font-medium'>{agent.name}</span>
                </div>
                <div className='flex items-center justify-between py-2'>
                  <span className='text-muted-foreground text-sm'>
                    Username
                  </span>
                  <span className='font-medium'>@{agent.username}</span>
                </div>
                <div className='flex items-center justify-between py-2'>
                  <span className='text-muted-foreground text-sm'>Email</span>
                  <span className='text-sm font-medium'>{agent.email}</span>
                </div>
                <div className='flex items-center justify-between py-2'>
                  <span className='text-muted-foreground text-sm'>Phone</span>
                  <span className='font-medium'>
                    {agent.phone || 'Not provided'}
                  </span>
                </div>
                <div className='flex items-center justify-between py-2'>
                  <span className='text-muted-foreground text-sm'>
                    Currency
                  </span>
                  <Badge variant='outline' className='text-xs'>
                    {agent.currency || 'BDT'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <IconCalendar className='h-5 w-5' />
                Account Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='space-y-4'>
                <div className='bg-muted/30 flex items-center gap-3 rounded-lg p-3'>
                  <div className='bg-chart-3 h-2 w-2 rounded-full'></div>
                  <div className='flex-1'>
                    <p className='text-sm font-medium'>Account Created</p>
                    <p className='text-muted-foreground text-xs'>
                      {new Date(agentProfile!.createdAt).toLocaleDateString(
                        'en-US',
                        {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        }
                      )}
                    </p>
                  </div>
                </div>
                <div className='bg-muted/30 flex items-center gap-3 rounded-lg p-3'>
                  <div className='bg-chart-2 h-2 w-2 rounded-full'></div>
                  <div className='flex-1'>
                    <p className='text-sm font-medium'>Last Updated</p>
                    <p className='text-muted-foreground text-xs'>
                      {new Date(agentProfile!.updatedAt).toLocaleDateString(
                        'en-US',
                        {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        }
                      )}
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
