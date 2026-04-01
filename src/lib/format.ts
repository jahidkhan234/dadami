import { format, formatDistanceToNow } from 'date-fns';
import { bn, enUS } from 'date-fns/locale';

/**
 * Returns a relative "time ago" string, e.g. "3 days ago"
 * @param date - Date, string, or timestamp
 * @param opts - Optional options (locale, showSuffix, etc.)
 */
export function formatTimeAgo(
  date: Date | string | number | undefined,
  opts: {
    locale?: 'en' | 'bn';
    addSuffix?: boolean;
    capitalize?: boolean;
  } = {}
): string {
  if (!date) return '';

  const { locale = 'en', addSuffix = true, capitalize = false } = opts;

  try {
    const loc = locale === 'bn' ? bn : enUS;

    let result = formatDistanceToNow(new Date(date), {
      addSuffix,
      locale: loc
    });

    if (capitalize) {
      result = result.charAt(0).toUpperCase() + result.slice(1);
    }

    return result;
  } catch (error) {
    console.error('formatTimeAgo error:', error);
    return '';
  }
}

/**
 * Formats a date into readable format like "Oct 26, 2025"
 * @param date - Date or timestamp
 * @param opts - Intl.DateTimeFormatOptions override
 */
export function formatDate(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {}
): string {
  if (!date) return '';

  try {
    return format(new Date(date), 'PPP', {
      locale: enUS
    });
  } catch (error) {
    console.error('formatDate error:', error);
    return '';
  }
}

/**
 * Auto-detect: If date is within a week → show "x days ago"
 * Else show full date format
 */
export function formatSmartDate(
  date: Date | string | number | undefined,
  locale: 'en' | 'bn' = 'en'
): string {
  if (!date) return '';

  const now = new Date();
  const d = new Date(date);
  const diffDays = Math.floor(
    (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Within 7 days → show "x days ago"
  if (diffDays < 7) {
    return formatTimeAgo(d, { locale, addSuffix: true });
  }

  // Older → show standard date
  return formatDate(d);
}
