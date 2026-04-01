import { getAllSettings } from '@/lib/actions/setting.actions';
import { getCachedSetting, getCacheStatus } from '@/lib/settings-cache';

export default async function CacheTestPage() {
  const settings = await getAllSettings();
  const cacheStatus = getCacheStatus();

  // Test specific setting
  const currencyRate = await getCachedSetting('currency_exchange_rate');

  return (
    <div className='space-y-6 p-6'>
      <h1 className='text-2xl font-bold'>Cache Test Page</h1>

      <div className='grid gap-4'>
        <div className='rounded-lg border p-4'>
          <h2 className='mb-2 text-lg font-semibold'>Cache Status</h2>
          <pre className='rounded bg-gray-100 p-2 text-sm'>
            {JSON.stringify(cacheStatus, null, 2)}
          </pre>
        </div>

        <div className='rounded-lg border p-4'>
          <h2 className='mb-2 text-lg font-semibold'>
            Currency Exchange Rate (Cached)
          </h2>
          <p className='font-mono text-lg'>{currencyRate || 'Not found'}</p>
        </div>

        <div className='rounded-lg border p-4'>
          <h2 className='mb-2 text-lg font-semibold'>
            All Settings (Database)
          </h2>
          <div className='space-y-2'>
            {settings.map((setting) => (
              <div
                key={setting.key}
                className='flex items-center justify-between rounded bg-gray-50 p-2'
              >
                <span className='font-mono text-sm'>{setting.key}</span>
                <span className='font-mono text-sm'>{setting.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
