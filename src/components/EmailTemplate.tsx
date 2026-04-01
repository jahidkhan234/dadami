import * as React from 'react';

export interface EmailTemplateProps {
  firstName: string;
  headline: string;
  body: string;
  ctaText?: string;
  ctaUrl?: string;
  footerNote?: string;
  highlight?: string;
}

const baseColors = {
  bg: '#0b1115',
  card: '#0f1d24',
  border: '#1f2f38',
  primary: '#22c55e',
  primaryDark: '#16a34a',
  text: '#e6f4ea',
  subtext: '#9fb4c1',
  muted: '#7f95a3'
};

/**
 * Branded email template for transactional sends (Resend React renderer).
 * Pass fully-specified copy for each usage.
 */
export const EmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({
  firstName,
  headline,
  body,
  ctaText,
  ctaUrl,
  footerNote = 'If you did not request this, you can ignore this email.',
  highlight
}) => {
  return (
    <div
      style={{
        fontFamily: 'Inter, Arial, sans-serif',
        background: 'linear-gradient(145deg, #081018, #0f1722 40%, #0b141b)',
        color: baseColors.text,
        padding: '32px 0',
        width: '100%'
      }}
    >
      <table
        width='100%'
        cellPadding={0}
        cellSpacing={0}
        style={{
          maxWidth: 560,
          margin: '0 auto',
          background: baseColors.card,
          borderRadius: 16,
          border: `1px solid ${baseColors.border}`,
          boxShadow: '0 18px 40px rgba(0,0,0,0.55)'
        }}
      >
        <tbody>
          <tr>
            <td
              style={{
                padding: '26px 32px 16px',
                textAlign: 'center',
                background:
                  'radial-gradient(circle at 20% 20%, rgba(34,197,94,0.18), transparent 35%), radial-gradient(circle at 80% 0%, rgba(59,130,246,0.18), transparent 32%)',
                borderBottom: `1px solid ${baseColors.border}`,
                borderTopLeftRadius: 16,
                borderTopRightRadius: 16
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 14px',
                  borderRadius: 999,
                  background: 'rgba(34,197,94,0.08)',
                  border: `1px solid ${baseColors.border}`
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: '50%',
                    background:
                      'linear-gradient(135deg, #22c55e, #0ea5e9 60%, #22c55e)',
                    display: 'grid',
                    placeItems: 'center',
                    color: '#0b1115',
                    fontWeight: 800,
                    fontSize: 16,
                    letterSpacing: 0.5
                  }}
                >
                  BH
                </div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontSize: 14, color: '#9fb4c1' }}>
                    Bet Heaven
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800 }}>
                    {headline}
                  </div>
                </div>
              </div>
              <div
                style={{
                  marginTop: 12,
                  fontSize: 14,
                  color: '#b8d4e0',
                  letterSpacing: 0.1
                }}
              >
                Hi {firstName},
              </div>
            </td>
          </tr>

          <tr>
            <td
              style={{
                padding: '16px 32px 8px',
                fontSize: 14,
                color: '#d7e6ef',
                lineHeight: 1.6,
                textAlign: 'center'
              }}
            >
              {body}
            </td>
          </tr>

          {highlight && (
            <tr>
              <td style={{ padding: '6px 32px 4px', textAlign: 'center' }}>
                <div
                  style={{
                    background: '#0a1f16',
                    border: `1px solid ${baseColors.border}`,
                    borderRadius: 12,
                    padding: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      letterSpacing: 4,
                      fontSize: 18,
                      fontWeight: 800,
                      color: baseColors.primary,
                      textAlign: 'center',
                      padding: '12px',
                      background: 'rgba(34,197,94,0.08)',
                      borderRadius: 10,
                      border: `1px dashed ${baseColors.border}`
                    }}
                  >
                    {highlight}
                  </div>

                  <a
                    href={ctaUrl || 'https://betheaven.com'}
                    style={{
                      display: 'inline-block',
                      background: `linear-gradient(90deg, ${baseColors.primary}, ${baseColors.primaryDark})`,
                      color: baseColors.bg,
                      textDecoration: 'none',
                      padding: '12px 16px',
                      borderRadius: 10,
                      fontWeight: 700,
                      fontSize: 13,
                      whiteSpace: 'nowrap',
                      boxShadow: '0 8px 18px rgba(34,197,94,0.25)'
                    }}
                  >
                    {ctaText || 'Copy code'}
                  </a>
                </div>
                <div
                  style={{
                    marginTop: 10,
                    fontSize: 12,
                    color: '#9fb4c1'
                  }}
                >
                  Tip: tap “Copy code” or highlight the digits to copy.
                </div>
              </td>
            </tr>
          )}

          {ctaUrl && ctaText && (
            <tr>
              <td style={{ padding: '10px 32px 22px', textAlign: 'center' }}>
                <a
                  href={ctaUrl}
                  style={{
                    display: 'inline-block',
                    background: `linear-gradient(90deg, ${baseColors.primary}, ${baseColors.primaryDark})`,
                    color: baseColors.bg,
                    textDecoration: 'none',
                    padding: '12px 22px',
                    borderRadius: 12,
                    fontWeight: 700,
                    fontSize: 14,
                    boxShadow: '0 14px 30px rgba(34,197,94,0.25)'
                  }}
                >
                  {ctaText}
                </a>
              </td>
            </tr>
          )}

          <tr>
            <td
              style={{
                padding: '0 32px 24px',
                fontSize: 12,
                color: '#7f95a3',
                lineHeight: 1.5,
                textAlign: 'center'
              }}
            >
              {footerNote}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default EmailTemplate;
