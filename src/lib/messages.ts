import { getMessages as getIntlMessages } from 'next-intl/server';

export async function getMessages(locale: string) {
  try {
    return await getIntlMessages({ locale });
  } catch (error) {
    console.error('[lib/messages] failed to load messages', error);
    return {};
  }
}
