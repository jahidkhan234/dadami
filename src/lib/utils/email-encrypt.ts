/**
 * Encrypts/masks an email address for display
 * Example: f****a@g***.com
 */
export function encryptEmail(email: string): string {
  if (!email || !email.includes('@')) {
    return email;
  }

  const [localPart, domain] = email.split('@');

  // Handle local part (before @) - format: first char + stars + last char
  let encryptedLocal = '';
  if (localPart.length === 1) {
    encryptedLocal = localPart + '***';
  } else if (localPart.length === 2) {
    encryptedLocal = localPart[0] + '***' + localPart[1];
  } else {
    encryptedLocal = localPart[0] + '***' + localPart[localPart.length - 1];
  }

  // Handle domain part (after @) - format: first char + stars + extension
  // Example: gmail.com -> g***.com
  const [domainName, ...domainExt] = domain.split('.');
  const domainExtension = domainExt.join('.');

  let encryptedDomain = '';
  if (domainName.length === 0) {
    encryptedDomain = '***';
  } else if (domainName.length === 1) {
    encryptedDomain = domainName + '***';
  } else {
    encryptedDomain = domainName[0] + '***';
  }

  return `${encryptedLocal}@${encryptedDomain}.${domainExtension}`;
}
