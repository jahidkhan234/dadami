import { EmailTemplateProps } from '@/components/EmailTemplate';
import React from 'react';
import { Resend } from 'resend';

type MailOptions =
  | { to: string; subject: string; html: string; text?: string; react?: never }
  | {
      to: string;
      subject: string;
      react: React.ReactElement;
      text?: string;
      html?: never;
    }
  | { to: string; subject: string; text: string; html?: never; react?: never };

export type TemplateKind = 'forgot' | 'verification' | 'promo';

export const buildTemplate = (
  kind: TemplateKind,
  opts: { name: string; code?: string; ctaUrl?: string; extra?: string }
): EmailTemplateProps => {
  const base = {
    firstName: opts.name || 'there',
    footerNote: 'If you did not request this, you can ignore this email.',
    ctaUrl: opts.ctaUrl || 'https://betheaven.com'
  };

  switch (kind) {
    case 'forgot':
      return {
        ...base,
        headline: 'Password reset OTP',
        body: 'Use the one-time code below to reset your password. It expires soon.',
        highlight: opts.code ?? '',
        ctaText: 'Reset password'
      };
    case 'verification':
      return {
        ...base,
        headline: 'Verify your email',
        body: 'Enter the verification code below to confirm your email address.',
        highlight: opts.code ?? '',
        ctaText: 'Verify email'
      };
    case 'promo':
      return {
        ...base,
        headline: 'Special promotion just for you',
        body: opts.extra
          ? opts.extra
          : 'Enjoy this limited-time offer. Apply your code below.',
        highlight: opts.code ?? '',
        ctaText: 'Claim offer'
      };
    default:
      return {
        ...base,
        headline: 'Hello from Bet Heaven',
        body: 'Stay tuned for updates.',
        ctaText: 'Open Bet Heaven'
      };
  }
};

// Initialize Resend client
const resendApiKey =
  process.env.RESEND_API_KEY || 're_5icTD9F8_4NaUCE5kW9KhJkEeces7o5K9';
const resend = new Resend(resendApiKey);

export const sendMail = async (options: MailOptions) => {
  try {
    const payload: any = {
      from: `Bet Heaven <no-reply@betheven.com>`,
      to: options.to,
      subject: options.subject
    };

    if ((options as any).react) {
      payload.react = (options as any).react;
    } else if ((options as any).html) {
      payload.html = (options as any).html;
    } else if ((options as any).text) {
      payload.text = (options as any).text;
    }

    // Always include text fallback when provided
    if ((options as any).text) {
      payload.text = (options as any).text;
    }

    // Cast to any to satisfy Resend template-or-body union
    const { data, error } = await resend.emails.send(payload as any);

    if (error) {
      console.error('Resend error:', error);
      return false;
    }

    console.log(`Email sent to ${options.to}`, data);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};
