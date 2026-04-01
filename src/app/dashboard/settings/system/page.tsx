import { EmptyMuted } from '@/components/empty';
import { getAllSettings } from '@/lib/actions/setting.actions';
import { Settings } from 'lucide-react';
import { AddSettingForm } from './_components/add-setting-form';
import { SettingItem } from './_components/setting-item';

export default async function SystemConfigPage() {
  const settings = await getAllSettings();

  return (
    <div className='relative space-y-6'>
      {settings.length === 0 ? (
        <div className='flex flex-col items-center py-4'>
          <EmptyMuted
            title='No system configuration found'
            description='Please add a system configuration to get started'
            icon={<Settings size={40} />}
            showRefreshButton={false}
          />
          <AddSettingForm />
        </div>
      ) : (
        <div>
          <div className='fixed right-7 bottom-5'>
            <AddSettingForm />
          </div>

          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {settings.map((setting) => (
              <SettingItem key={setting.key} setting={setting} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
