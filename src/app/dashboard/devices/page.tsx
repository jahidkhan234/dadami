import PageContainer from '@/components/layout/page-container';
import { getAllDevicesAndNumbers } from '@/lib/actions/payout.actions';
import { hasRole } from '@/lib/utils/roles';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import { AllDevicesManagement } from './_components/all-devices-management';

export const metadata = {
  title: 'Dashboard: All Devices & Numbers',
  description:
    'View and manage all devices and payout numbers across all agents'
};

export default async function AllDevicesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const user = session.user as { role: string; id: string };

  // Only allow ADMIN and SUPER_ADMIN
  if (!hasRole(user, [UserRole.ADMIN, UserRole.SUPER_ADMIN])) {
    redirect('/dashboard');
  }

  // Get all devices and numbers
  const devicesResult = await getAllDevicesAndNumbers();

  return (
    <PageContainer>
      <div className='flex flex-1 flex-col space-y-6'>
        <AllDevicesManagement initialDevices={devicesResult.devices || []} />
      </div>
    </PageContainer>
  );
}
