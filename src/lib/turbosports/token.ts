// lib/sportsbook/token.ts
import crypto from 'crypto';

const MAX_TOKEN_LENGTH = 80;

export function createSportsbookToken(userId: string): string {
  // must contain letters + numbers, unique, 10–100 chars
  const random = crypto.randomBytes(16).toString('hex'); // letters+numbers
  const ts = Date.now().toString(36);

  let token = `${userId}-${ts}-${random}`;
  if (token.length > MAX_TOKEN_LENGTH) {
    token = token.slice(0, MAX_TOKEN_LENGTH);
  }

  return token;
}
