// export function encodePaymentData(data: {
//   transactionId: string;
//   amount: number;
//   provider: string;
//   mobileBankingType: string;
//   agentNumber: string;
// }): string {
//   const jsonString = JSON.stringify(data);
//   const base64 = Buffer.from(jsonString).toString('base64');
//   // Convert to URL-safe base64
//   return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
// }

// export function decodePaymentData(token: string): {
//   transactionId: string;
//   amount: number;
//   provider: string;
//   mobileBankingType: string;
//   agentNumber: string;
// } | null {
//   try {
//     // Convert from URL-safe base64 back to standard base64
//     let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
//     // Add padding if needed
//     while (base64.length % 4) {
//       base64 += '=';
//     }
//     const jsonString = Buffer.from(base64, 'base64').toString('utf-8');
//     return JSON.parse(jsonString);
//   } catch {
//     return null;
//   }
// }

// export function decodePaymentData(token: string): {
//   transactionId: string;
//   amount: number;
//   provider: string;
//   mobileBankingType: string;
//   agentNumber: string;
// } | null {
//   try {
//     // Convert from URL-safe Base64 back to regular Base64
//     let base64 = token.replace(/-/g, '+').replace(/_/g, '/');

//     // Add padding ("=") if missing, Base64 length must be divisible by 4
//     while (base64.length % 4 !== 0) {
//       base64 += '=';
//     }

//     // Decode Base64 → JSON string
//     const jsonString = Buffer.from(base64, 'base64').toString('utf-8');

//     // Parse JSON
//     const data = JSON.parse(jsonString);

//     // Validate minimum required fields
//     if (
//       typeof data.transactionId !== 'string' ||
//       typeof data.amount !== 'number' ||
//       typeof data.provider !== 'string' ||
//       typeof data.mobileBankingType !== 'string' ||
//       typeof data.agentNumber !== 'string'
//     ) {
//       return null;
//     }

//     return data;
//   } catch {
//     return null;
//   }
// }

export type PaymentTokenPayload = {
  transactionId: string;
  amount: number;
  provider: string;
  mobileBankingType: string;
  agentNumber: string;
};

export function encodePaymentData(data: PaymentTokenPayload): string {
  const jsonString = JSON.stringify(data);
  const base64 = Buffer.from(jsonString).toString('base64');
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

export function decodePaymentData(token: string): PaymentTokenPayload | null {
  try {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) base64 += '=';

    const jsonString = Buffer.from(base64, 'base64').toString('utf8');
    const data = JSON.parse(jsonString);

    if (
      typeof data.transactionId !== 'string' ||
      typeof data.amount !== 'number' ||
      typeof data.provider !== 'string' ||
      typeof data.mobileBankingType !== 'string' ||
      typeof data.agentNumber !== 'string'
    ) {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}
