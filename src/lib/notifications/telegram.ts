/**
 * Telegram notification for affiliate credentials.
 * Env: TELEGRAM_BOT_TOKEN, TELEGRAM_CREDENTIALS_CHAT_ID (optional; if not set, logs only).
 */

export type SendAffiliateCredentialsParams = {
  applicantUserId?: string;
  newAffiliateUserId: string;
  username: string;
  rawPassword: string;
  email?: string;
};

async function sendTelegramMessage(
  text: string,
  chatId?: string
): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const defaultChatId = process.env.TELEGRAM_CREDENTIALS_CHAT_ID;
  const targetChatId = chatId ?? defaultChatId;

  if (!token || !targetChatId) {
    console.info(
      '[Telegram] Credentials notification (no TELEGRAM_BOT_TOKEN or TELEGRAM_CREDENTIALS_CHAT_ID):',
      {
        textPreview: text.slice(0, 80) + '...'
      }
    );
    return;
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: targetChatId,
      text,
      parse_mode: 'HTML'
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Telegram API error: ${res.status} ${err}`);
  }
}

/**
 * Sends affiliate login credentials to the configured Telegram chat (and optionally to applicant).
 * If TELEGRAM_BOT_TOKEN / TELEGRAM_CREDENTIALS_CHAT_ID are not set, logs and returns successfully.
 */
export async function sendAffiliateCredentials(
  params: SendAffiliateCredentialsParams
): Promise<void> {
  const { username, rawPassword, email } = params;

  const lines = [
    'Affiliate account created',
    `Username: <code>${username}</code>`,
    `Password: <code>${rawPassword}</code>`
  ];
  if (email) lines.push(`Email: ${email}`);
  const text = lines.join('\n');

  await sendTelegramMessage(text);
}
