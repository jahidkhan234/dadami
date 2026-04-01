'use client';

import { CheckCircle2, Download, Info, Play, Shield } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function AppDownloadPage() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get('type');

  const [activeTab, setActiveTab] = useState<'ios' | 'android'>(() => {
    // Set initial tab based on URL parameter
    if (typeParam === 'ios') return 'ios';
    if (typeParam === 'android') return 'android';
    return 'android'; // default
  });

  // Update tab when URL parameter changes
  useEffect(() => {
    if (typeParam === 'ios') {
      setActiveTab('ios');
    } else if (typeParam === 'android') {
      setActiveTab('android');
    }
  }, [typeParam]);

  return (
    <div className='relative flex min-h-screen items-center justify-center overflow-hidden bg-[#01100b] px-4 py-8'>
      {/* Background gradient effects */}
      <div className='absolute inset-0 bg-linear-to-b from-emerald-500/10 via-transparent to-transparent' />
      <div className='absolute inset-0 bg-linear-to-r from-transparent via-emerald-500/5 to-transparent' />

      <div className='relative z-10 w-full max-w-4xl'>
        {/* Install App Section */}
        <div className='rounded-2xl border border-emerald-400/20 bg-[#0a1f17]/95 p-6 shadow-2xl backdrop-blur-xl md:p-8'>
          {/* Header */}
          <h2 className='mb-6 text-center text-2xl font-bold text-white md:text-3xl'>
            Install app
          </h2>

          {/* Tabs */}
          <div className='mb-6 flex gap-2'>
            <button
              onClick={() => setActiveTab('ios')}
              className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === 'ios'
                  ? 'bg-emerald-500/30 text-white shadow-md'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800/70'
              }`}
            >
              iOS
            </button>
            <button
              onClick={() => setActiveTab('android')}
              className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === 'android'
                  ? 'bg-emerald-500/30 text-white shadow-md'
                  : 'bg-gray-800/50 text-gray-400 hover:bg-gray-800/70'
              }`}
            >
              Android
            </button>
          </div>

          {/* Content based on active tab */}
          {activeTab === 'android' ? (
            <div className='space-y-6'>
              {/* Download Button */}
              <div className='text-center'>
                <Link
                  href='/betheven.apk'
                  target='_blank'
                  download='betheven.apk'
                  className='inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 py-6 text-base font-semibold text-white transition-colors hover:bg-emerald-600 md:w-auto md:min-w-[280px]'
                >
                  <Download className='h-5 w-5' />
                  Download APK
                </Link>
              </div>

              {/* Video/GIF Instruction Section */}
              <div className='rounded-xl border border-emerald-400/30 bg-gray-900/50 p-4'>
                <h3 className='mb-3 flex items-center gap-2 text-lg font-semibold text-white'>
                  <Play className='h-5 w-5 text-emerald-400' />
                  Installation Guide
                </h3>
                <div className='relative aspect-video w-full overflow-hidden rounded-lg bg-gray-800'>
                  {/* Placeholder for video/GIF - Replace with actual video or GIF */}
                  <div className='flex h-full w-full items-center justify-center bg-linear-to-br from-emerald-500/20 to-cyan-500/20'>
                    <div className='text-center'>
                      <Play className='mx-auto h-12 w-12 text-emerald-400/50' />
                      <p className='mt-2 text-sm text-gray-400'>
                        Video/GIF instruction will appear here
                      </p>
                      <p className='mt-1 text-xs text-gray-500'>
                        Add your installation video or GIF to{' '}
                        <code className='rounded bg-gray-800 px-1 py-0.5 text-emerald-400'>
                          /public/images/apk-img/
                        </code>
                      </p>
                    </div>
                    {/* Uncomment below and add your video/GIF path */}
                    {/* <Image
                      src='/images/apk-img/android-install.gif'
                      alt='Android Installation Guide'
                      fill
                      className='object-contain'
                    /> */}
                    {/* Or for video:
                    <video
                      className='h-full w-full object-contain'
                      controls
                      autoPlay
                      loop
                      muted
                    >
                      <source src='/images/apk-img/android-install.mp4' type='video/mp4' />
                    </video> */}
                  </div>
                </div>
              </div>

              {/* Step-by-Step Instructions */}
              <div className='space-y-4 rounded-xl border border-emerald-400/30 bg-gray-900/50 p-6'>
                <h3 className='mb-4 flex items-center gap-2 text-lg font-semibold text-white'>
                  <CheckCircle2 className='h-5 w-5 text-emerald-400' />
                  Step-by-Step Instructions
                </h3>
                <div className='space-y-4'>
                  <div className='flex gap-4'>
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/30 text-sm font-bold text-emerald-300'>
                      1
                    </div>
                    <div className='flex-1'>
                      <h4 className='mb-1 font-semibold text-white'>
                        Download the APK file
                      </h4>
                      <p className='text-sm text-gray-300'>
                        Click the &quot;Download APK&quot; button above to
                        download the beteven.apk file to your Android device.
                      </p>
                    </div>
                  </div>

                  <div className='flex gap-4'>
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/30 text-sm font-bold text-emerald-300'>
                      2
                    </div>
                    <div className='flex-1'>
                      <h4 className='mb-1 font-semibold text-white'>
                        Enable Unknown Sources
                      </h4>
                      <p className='text-sm text-gray-300'>
                        Go to Settings → Security → Enable &quot;Install from
                        Unknown Sources&quot; or &quot;Allow from this
                        source&quot; when prompted.
                      </p>
                    </div>
                  </div>

                  <div className='flex gap-4'>
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/30 text-sm font-bold text-emerald-300'>
                      3
                    </div>
                    <div className='flex-1'>
                      <h4 className='mb-1 font-semibold text-white'>
                        Install the APK
                      </h4>
                      <p className='text-sm text-gray-300'>
                        Open the downloaded APK file from your Downloads folder
                        and tap &quot;Install&quot;. Wait for the installation
                        to complete.
                      </p>
                    </div>
                  </div>

                  <div className='flex gap-4'>
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/30 text-sm font-bold text-emerald-300'>
                      4
                    </div>
                    <div className='flex-1'>
                      <h4 className='mb-1 font-semibold text-white'>
                        Launch the App
                      </h4>
                      <p className='text-sm text-gray-300'>
                        Once installed, tap &quot;Open&quot; or find the
                        BetHeven app icon on your home screen to launch the app.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Play Protect Warning Info */}
              <div className='rounded-xl border border-amber-400/30 bg-amber-500/10 p-4'>
                <div className='flex items-start gap-3'>
                  <Shield className='mt-0.5 h-5 w-5 shrink-0 text-amber-300' />
                  <div className='flex-1'>
                    <h4 className='mb-1 font-semibold text-amber-200'>
                      Play Protect Warning?
                    </h4>
                    <p className='text-sm text-amber-200/90'>
                      If you see a Play Protect warning, don&apos;t worry! This
                      is normal for apps not from the Play Store. Tap{' '}
                      <strong className='text-amber-100'>
                        &quot;More details&quot;
                      </strong>{' '}
                      then{' '}
                      <strong className='text-amber-100'>
                        &quot;Install anyway&quot;
                      </strong>{' '}
                      to proceed with the installation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className='space-y-6'>
              {/* Video/GIF Instruction Section */}
              <div className='rounded-xl border border-emerald-400/30 bg-gray-900/50 p-4'>
                <h3 className='mb-3 flex items-center gap-2 text-lg font-semibold text-white'>
                  <Play className='h-5 w-5 text-emerald-400' />
                  Installation Guide
                </h3>
                <div className='relative aspect-video w-full overflow-hidden rounded-lg bg-gray-800'>
                  {/* Placeholder for video/GIF - Replace with actual video or GIF */}
                  <div className='flex h-full w-full items-center justify-center bg-linear-to-br from-emerald-500/20 to-cyan-500/20'>
                    <div className='text-center'>
                      <Play className='mx-auto h-12 w-12 text-emerald-400/50' />
                      <p className='mt-2 text-sm text-gray-400'>
                        Video/GIF instruction will appear here
                      </p>
                      <p className='mt-1 text-xs text-gray-500'>
                        Add your installation video or GIF to{' '}
                        <code className='rounded bg-gray-800 px-1 py-0.5 text-emerald-400'>
                          /public/images/apk-img/
                        </code>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step-by-Step Instructions */}
              <div className='space-y-4 rounded-xl border border-emerald-400/30 bg-gray-900/50 p-6'>
                <h3 className='mb-4 flex items-center gap-2 text-lg font-semibold text-white'>
                  <CheckCircle2 className='h-5 w-5 text-emerald-400' />
                  Step-by-Step Instructions
                </h3>
                <div className='space-y-4'>
                  <div className='flex gap-4'>
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/30 text-sm font-bold text-emerald-300'>
                      1
                    </div>
                    <div className='flex-1'>
                      <h4 className='mb-1 font-semibold text-white'>
                        Open in Safari
                      </h4>
                      <p className='text-sm text-gray-300'>
                        Make sure you&apos;re viewing this page in Safari
                        browser on your iPhone or iPad. Other browsers may not
                        support this feature.
                      </p>
                    </div>
                  </div>

                  <div className='flex gap-4'>
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/30 text-sm font-bold text-emerald-300'>
                      2
                    </div>
                    <div className='flex-1'>
                      <h4 className='mb-1 font-semibold text-white'>
                        Tap the Share Button
                      </h4>
                      <p className='text-sm text-gray-300'>
                        Look for the Share button (square with arrow pointing
                        up) at the bottom of your Safari browser. Tap it to open
                        the share menu.
                      </p>
                    </div>
                  </div>

                  <div className='flex gap-4'>
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/30 text-sm font-bold text-emerald-300'>
                      3
                    </div>
                    <div className='flex-1'>
                      <h4 className='mb-1 font-semibold text-white'>
                        Select &quot;Add to Home Screen&quot;
                      </h4>
                      <p className='text-sm text-gray-300'>
                        Scroll down in the share menu and tap{' '}
                        <strong className='text-emerald-300'>
                          &quot;Add to Home Screen&quot;
                        </strong>
                        . You may need to scroll to see this option.
                      </p>
                    </div>
                  </div>

                  <div className='flex gap-4'>
                    <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/30 text-sm font-bold text-emerald-300'>
                      4
                    </div>
                    <div className='flex-1'>
                      <h4 className='mb-1 font-semibold text-white'>
                        Confirm & Add
                      </h4>
                      <p className='text-sm text-gray-300'>
                        You can customize the app name if you want, then tap{' '}
                        <strong className='text-emerald-300'>
                          &quot;Add&quot;
                        </strong>{' '}
                        in the top right corner. The app icon will appear on
                        your home screen!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Box */}
              <div className='rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4'>
                <div className='flex items-start gap-3'>
                  <Info className='mt-0.5 h-5 w-5 shrink-0 text-emerald-300' />
                  <div className='flex-1'>
                    <h4 className='mb-1 font-semibold text-emerald-200'>
                      Works Like a Native App
                    </h4>
                    <p className='text-sm text-emerald-200/90'>
                      Once added to your home screen, BetHeven will work just
                      like a native app. You can open it directly from your home
                      screen, and it will run in full-screen mode without the
                      Safari browser interface.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Close Button */}
          <div className='mt-6 flex justify-center'>
            <Link
              href='/'
              className='rounded-lg bg-gray-800/50 px-6 py-2.5 text-sm font-medium text-gray-300 transition-colors hover:bg-gray-800/70'
            >
              Close
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
