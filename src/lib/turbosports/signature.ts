import { jwtVerify, SignJWT } from 'jose';

const PARTNER_SECRET = process.env.SPORTSBOOK_SECRET_KEY;

export async function verifyJWSSignature(
  signature: string,
  rawBody: string
): Promise<boolean> {
  try {
    // Encode the raw body as base64url
    const encodedPayload = Buffer.from(rawBody, 'utf-8').toString('base64url');

    // Split the signature into parts
    const [header, , signaturePart] = signature.split('.');

    if (!header || !signaturePart) {
      return false;
    }

    // Reconstruct the full JWT with the payload
    const token = [header, encodedPayload, signaturePart].join('.');

    // Verify the JWT
    const secret = new TextEncoder().encode(PARTNER_SECRET);
    await jwtVerify(token, secret, {
      algorithms: ['HS256']
    });

    return true;
  } catch (error) {
    console.error('[Turbosports] Signature verification failed:', error);
    return false;
  }
}

export async function generateJWSSignature(payload: string): Promise<string> {
  try {
    const secret = new TextEncoder().encode(PARTNER_SECRET);

    // Create JWT
    const jwt = await new SignJWT({})
      .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .sign(secret);

    // Remove the middle part (payload) to create detached JWS
    const [header, , signature] = jwt.split('.');
    return `${header}..${signature}`;
  } catch (error) {
    console.error('[Turbosports] Signature generation failed:', error);
    throw error;
  }
}
