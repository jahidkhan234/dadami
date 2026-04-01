'use client';

import { Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { BsTwitterX } from 'react-icons/bs';
import { FaWhatsappSquare } from 'react-icons/fa';
import { FaFacebook } from 'react-icons/fa6';
import { LiaTelegramPlane } from 'react-icons/lia';

interface SocialShareCardProps {
  referralCode: string;
}

export function SocialShareCard({ referralCode }: SocialShareCardProps) {
  const t = useTranslations('BettingHomePage');
  const handleShare = async (platform: string) => {
    const shareText = t('referral.socialShare.shareText', {
      code: referralCode
    });
    const referralLink = `https://www.betheven.com/auth/register/?ref=${referralCode}`;
    const encodedText = encodeURIComponent(shareText);
    const encodedLink = encodeURIComponent(referralLink);

    let shareUrl = '';

    switch (platform) {
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodedText}%20${encodedLink}`;
        break;
      case 'telegram':
        shareUrl = `https://t.me/share/url?url=${encodedLink}&text=${encodedText}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedLink}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedLink}`;
        break;
      case 'native':
        if (navigator.share) {
          try {
            await navigator.share({
              title: t('referral.socialShare.shareTitle'),
              text: shareText,
              url: referralLink
            });
            return;
          } catch (err) {
            console.log('Share cancelled');
            return;
          }
        }
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank');
    }
  };

  return (
    <div className='space-y-6 p-2'>
      {/* Liquid Glass Header */}
      <div className='space-y-2 text-center'>
        <div className='mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-blue-400/20 to-purple-500/20 shadow-lg backdrop-blur-lg'>
          <Share2 className='h-6 w-6 text-white' />
        </div>
        <h3 className='bg-gradient-to-r from-white to-blue-100 bg-clip-text text-xl font-bold text-transparent'>
          {t('referral.socialShare.title')}
        </h3>
        <p className='text-sm text-blue-100/70'>
          {t('referral.socialShare.description')}
        </p>
      </div>

      {/* Social Buttons Grid */}
      <div className='grid grid-cols-4 gap-3'>
        {/* WhatsApp */}
        <button
          onClick={() => handleShare('whatsapp')}
          className='group relative rounded-2xl border border-green-400/20 bg-green-500/10 p-3 backdrop-blur-lg transition-all duration-300 hover:scale-95 hover:border-green-400/40 active:scale-95 active:border-green-400/40'
        >
          <div className='absolute inset-0 rounded-2xl bg-gradient-to-br from-green-500/10 to-emerald-400/10 opacity-0 transition-opacity group-hover:opacity-100' />
          <FaWhatsappSquare className='relative z-10 mx-auto h-6 w-6 text-green-400' />
          <span className='relative z-10 mt-2 block text-center text-xs text-green-300/80'>
            {t('referral.socialShare.whatsapp')}
          </span>
        </button>

        {/* Telegram */}
        <button
          onClick={() => handleShare('telegram')}
          className='group relative rounded-2xl border border-blue-400/20 bg-blue-500/10 p-3 backdrop-blur-lg transition-all duration-300 hover:scale-95 hover:border-blue-400/40 active:scale-95 active:border-blue-400/40'
        >
          <div className='absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-400/10 opacity-0 transition-opacity group-hover:opacity-100' />
          <LiaTelegramPlane className='relative z-10 mx-auto h-6 w-6 text-blue-400' />
          <span className='relative z-10 mt-2 block text-center text-xs text-blue-300/80'>
            {t('referral.socialShare.telegram')}
          </span>
        </button>

        {/* Facebook */}
        <button
          onClick={() => handleShare('facebook')}
          className='group active: relative rounded-2xl border border-blue-500/20 bg-blue-600/10 p-3 backdrop-blur-lg transition-all duration-300 hover:scale-95 hover:border-blue-500/40 active:scale-95'
        >
          <div className='absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-600/10 to-blue-400/10 opacity-0 transition-opacity group-hover:opacity-100' />
          <FaFacebook className='relative z-10 mx-auto h-6 w-6 text-blue-500' />
          <span className='relative z-10 mt-2 block text-center text-xs text-blue-400/80'>
            {t('referral.socialShare.facebook')}
          </span>
        </button>

        {/* Twitter */}
        <button
          onClick={() => handleShare('twitter')}
          className='group relative rounded-2xl border border-sky-400/20 bg-sky-500/10 p-3 backdrop-blur-lg transition-all duration-300 hover:scale-95 hover:border-sky-400/40 active:scale-95 active:border-sky-400/40'
        >
          <div className='absolute inset-0 rounded-2xl bg-gradient-to-br from-sky-500/10 to-cyan-400/10 opacity-0 transition-opacity group-hover:opacity-100' />
          <BsTwitterX className='relative z-10 mx-auto h-6 w-6 text-sky-400' />
          <span className='relative z-10 mt-2 block text-center text-xs text-sky-300/80'>
            {t('referral.socialShare.twitter')}
          </span>
        </button>
      </div>

      {/* More Options Button */}
      <button
        onClick={() => handleShare('native')}
        className='group w-full rounded-2xl border border-white/20 bg-gradient-to-r from-blue-500/10 to-purple-500/10 p-4 backdrop-blur-lg transition-all duration-300 hover:scale-[1.02] hover:border-white/40 active:scale-95 active:border-white/40'
      >
        <div className='flex items-center justify-center space-x-2'>
          <Share2 className='h-5 w-5 text-white/80 transition-colors group-hover:text-white' />
          <span className='bg-gradient-to-r from-white to-blue-100 bg-clip-text font-medium text-transparent text-white'>
            {t('referral.socialShare.moreShareOptions')}
          </span>
        </div>
      </button>

      {/* Referral Code Display */}
      <div className='rounded-2xl border border-white/10 bg-black/20 p-4 backdrop-blur-lg'>
        <p className='mb-2 text-center text-xs text-blue-100/60'>
          {t('referral.socialShare.yourReferralCode')}
        </p>
        <div className='text-center'>
          <code className='rounded-lg bg-white/10 px-4 py-2 font-mono text-lg font-bold text-white'>
            {referralCode}
          </code>
        </div>
      </div>
    </div>
  );
}
