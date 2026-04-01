import { toast } from 'sonner';

/**
 * Universal clipboard copy function (SSR + mobile safe)
 */
export async function copyToClipboard(
  text: string | number,
  successMsg = 'Copied to clipboard',
  errorMsg = 'Failed to copy'
) {
  const textToCopy = String(text ?? '');

  if (!textToCopy) {
    toast.error('Nothing to copy');
    return false;
  }

  try {
    // ✅ Ensure we're in the browser
    if (typeof window === 'undefined') {
      throw new Error('Clipboard not available on server');
    }

    // ✅ Modern API (most browsers)
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(textToCopy);
    } else {
      // 🪶 Fallback for iOS / old browsers
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed'; // fixes iOS bug
      textarea.style.top = '0';
      textarea.style.left = '0';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();

      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);

      if (!successful) throw new Error('execCommand failed');
    }

    toast.success(successMsg);
    return true;
  } catch (err) {
    console.error('Clipboard copy failed:', err);
    toast.error(errorMsg);
    return false;
  }
}
