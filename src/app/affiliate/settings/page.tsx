import { EmptyMuted } from '@/components/empty';
import { getMyAffiliateDashboardData } from '@/lib/actions/affiliate.actions';
import { getMyProfile } from '@/lib/actions/user.actions';
import { auth } from 'auth';
import { redirect } from 'next/navigation';
import SettingsPage from './_components/affiliate-settings-client';

export const metadata = {
  title: 'Affiliate - Settings'
};

export default async function AffiliateSettingsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/auth/login');
  }

  const [affiliateData, profileData] = await Promise.all([
    getMyAffiliateDashboardData(),
    getMyProfile()
  ]);

  if (!affiliateData.success) {
    return (
      <div>
        <EmptyMuted
          title='Affiliate dashboard unavailable'
          description={
            affiliateData.error === 'Unauthorized'
              ? 'Please sign in.'
              : 'You are not enrolled as an affiliate.'
          }
          showRefreshButton={false}
        />
      </div>
    );
  }

  if (!profileData.success || !profileData.user) {
    return (
      <div>
        <EmptyMuted
          title='Profile unavailable'
          description='Failed to load profile data.'
          showRefreshButton={false}
        />
      </div>
    );
  }

  return (
    <div>
      <SettingsPage
        affiliate={affiliateData.marketer}
        profile={profileData.user as any}
      />
    </div>
  );
}
