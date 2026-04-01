// 'use server';

// import type { Channel, MobileBankingType, Transaction } from '@prisma/client';

// // Mock database - in production, this would use Prisma with your schema
// const transactions: Transaction[] = [];
// const smsLogs: Array<{
//   id: string;
//   trxId: string;
//   sender: string;
//   amount: number;
//   provider: Channel;
//   receivedAt: Date;
// }> = [];

// export async function createTransaction(data: {
//   amount: number;
//   provider: Channel;
//   mobileBankingType: MobileBankingType;
//   userPhone?: string;
// }): Promise<{
//   success: boolean;
//   transactionId?: string;
//   agentNumber?: string;
//   error?: string;
// }> {
//   try {
//     // In production, fetch the appropriate agent account from database
//     // For now, generate a mock agent number
//     const agentNumber = `01${Math.floor(Math.random() * 900000000 + 100000000)}`;

//     const transaction: Transaction = {
//       id: `TXN${Date.now()}`,
//       amount: data.amount,
//       provider: data.provider,
//       mobileBankingType: data.mobileBankingType,
//       agentNumber,
//       status: 'PENDING',
//       userPhone: data.userPhone,
//       createdAt: new Date()
//     };

//     transactions.push(transaction);

//     return {
//       success: true,
//       transactionId: transaction.id,
//       agentNumber
//     };
//   } catch (error) {
//     return {
//       success: false,
//       error: 'Failed to create transaction'
//     };
//   }
// }

// export async function verifyTransaction(data: {
//   transactionId: string;
//   trxId: string;
//   senderPhone: string;
//   currentAttempt?: number;
//   provider: Channel;
//   mobileBankingType: MobileBankingType;
//   agentNumber: string;
// }): Promise<{
//   success: boolean;
//   message: string;
//   remainingAttempts?: number;
//   shouldCancel?: boolean;
// }> {
//   try {
//     const transaction = transactions.find((t) => t.id === data.transactionId);

//     console.log(transaction);

//     if (!transaction) {
//       return {
//         success: false,
//         message: 'Transaction not found'
//       };
//     }

//     // Check if transaction is already cancelled
//     if (transaction.status === 'FAILED') {
//       return {
//         success: false,
//         message: 'This transaction has been cancelled',
//         shouldCancel: true
//       };
//     }

//     // Track attempt count
//     const attemptCount = (data.currentAttempt || 0) + 1;

//     // In production, query the SmsLog table to find matching SMS
//     // For demo: accept any TRX ID that's at least 8 characters
//     if (data.trxId.length >= 8) {
//       transaction.status = 'VERIFIED';
//       transaction.trxId = data.trxId;

//       return {
//         success: true,
//         message: 'Payment verified successfully!'
//       };
//     }

//     // Check if max attempts reached (5 attempts = 4 failures + 1 current)
//     if (attemptCount >= 5) {
//       transaction.status = 'FAILED';
//       return {
//         success: false,
//         message:
//           'Maximum verification attempts reached. Transaction cancelled.',
//         remainingAttempts: 0,
//         shouldCancel: true
//       };
//     }

//     return {
//       success: false,
//       message: 'No matching payment found. Please check your TRX ID.',
//       remainingAttempts: 5 - attemptCount
//     };
//   } catch (error) {
//     return {
//       success: false,
//       message: 'Verification failed. Please try again.'
//     };
//   }
// }

// export async function getTransaction(
//   transactionId: string
// ): Promise<Transaction | null> {
//   return transactions.find((t) => t.id === transactionId) || null;
// }
