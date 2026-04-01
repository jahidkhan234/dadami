import ChangePassword from './_components/change-password';
import DangerZone from './_components/danger-zone';
import DataAndPrivacy from './_components/data-and-privacy';
import SessionsAndDevices from './_components/sessions-and-devices';

const DashboardAccountPage = () => {
  return (
    <div className='space-y-6 pb-4'>
      <ChangePassword />
      <SessionsAndDevices />
      <DataAndPrivacy />
      <DangerZone />
    </div>
  );
};

export default DashboardAccountPage;
