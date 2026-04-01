// 'use client';

// import { Badge } from '@/components/ui/badge';
// import {
//   ResponsiveModal,
//   ResponsiveModalContent,
//   ResponsiveModalHeader,
//   ResponsiveModalTitle
// } from '@/components/ui/responsive-modal';
// import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
// import { copyToClipboard } from '@/lib/copy';
// import {
//   Transaction,
//   TransactionStatus,
//   TransactionType
// } from '@prisma/client';
// import { format } from 'date-fns';
// import {
//   ArrowDown,
//   ArrowUp,
//   Calendar,
//   CheckCircle2,
//   Copy,
//   DollarSign,
//   Hash,
//   Info,
//   XCircle
// } from 'lucide-react';
// import { toast } from 'sonner';

// interface TransactionDetailsModalProps {
//   transaction: Transaction & {
//     wallet?: {
//       user?: {
//         name: string | null;
//         username: string | null;
//         email: string | null;
//       };
//     };
//     agent?: {
//       user?: {
//         name: string | null;
//         username: string | null;
//         email: string | null;
//       };
//     };
//   };
//   isOpen: boolean;
//   onClose: () => void;
// }

// // Helper function to get transaction type colors
// const getTransactionTypeColor = (type: TransactionType) => {
//   switch (type) {
//     case 'DEPOSIT':
//     case 'WIN':
//     case 'JACKPOT':
//     case 'AGENT_TOP_UP':
//       return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800';
//     case 'WITHDRAWAL':
//     case 'BET':
//       return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800';
//     case 'REFUND':
//     case 'ROLLBACK':
//       return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800';
//     case 'BONUS':
//     case 'AGENT_COMMISSION':
//       return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800';
//     case 'ADJUSTMENT':
//     case 'AGENT_FUND_TRANSFER':
//     case 'AGENT_PAYOUT':
//       return 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800';
//     case 'TIP':
//     case 'FREESPIN':
//       return 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950 dark:text-pink-300 dark:border-pink-800';
//     default:
//       return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800';
//   }
// };

// // Helper function to get status colors
// const getStatusConfig = (status: TransactionStatus) => {
//   switch (status) {
//     case 'SUCCESS':
//       return {
//         Icon: CheckCircle2,
//         color:
//           'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800'
//       };
//     case 'FAILED':
//     case 'CANCELLED':
//       return {
//         Icon: XCircle,
//         color:
//           'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-800'
//       };
//     case 'PENDING':
//       return {
//         Icon: Info,
//         color:
//           'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950 dark:text-yellow-300 dark:border-yellow-800'
//       };
//     case 'REVERSED':
//       return {
//         Icon: ArrowDown,
//         color:
//           'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800'
//       };
//     default:
//       return {
//         Icon: Info,
//         color:
//           'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950 dark:text-gray-300 dark:border-gray-800'
//       };
//   }
// };

// const getAmountPrefix = (type: TransactionType) => {
//   switch (type) {
//     case 'DEPOSIT':
//     case 'WIN':
//     case 'JACKPOT':
//     case 'AGENT_TOP_UP':
//     case 'BONUS':
//     case 'REFUND':
//       return '+';
//     case 'WITHDRAWAL':
//     case 'BET':
//       return '-';
//     default:
//       return '';
//   }
// };

// export function TransactionDetailsModal({
//   transaction,
//   isOpen,
//   onClose
// }: TransactionDetailsModalProps) {
//   const { Icon: StatusIcon, color: statusColor } = getStatusConfig(
//     transaction.status
//   );
//   const typeColor = getTransactionTypeColor(transaction.type);
//   const isPositive =
//     transaction.type === 'DEPOSIT' ||
//     transaction.type === 'WIN' ||
//     transaction.type === 'JACKPOT' ||
//     transaction.type === 'AGENT_TOP_UP' ||
//     transaction.type === 'BONUS' ||
//     transaction.type === 'REFUND';

//   const handleCopy = async (text: string, label: string) => {
//     await copyToClipboard(text);
//     toast.success(`${label} copied to clipboard`);
//   };

//   const formatAmount = (amount: number | string | any) => {
//     let num: number;
//     if (typeof amount === 'string') {
//       num = parseFloat(amount);
//     } else if (
//       typeof amount === 'object' &&
//       amount !== null &&
//       'toNumber' in amount
//     ) {
//       // Handle Prisma Decimal type
//       num = amount.toNumber();
//     } else if (typeof amount === 'number') {
//       num = amount;
//     } else {
//       num = 0;
//     }
//     return num.toLocaleString(undefined, {
//       minimumFractionDigits: 2,
//       maximumFractionDigits: 2
//     });
//   };

//   const renderDetailRow = (
//     label: string,
//     value: string | number | null | undefined,
//     copyable = false,
//     icon?: React.ReactNode
//   ) => {
//     if (value === null || value === undefined || value === '') {
//       return null;
//     }

//     return (
//       <div className='border-border/40 flex items-center justify-between border-b py-2.5'>
//         <div className='text-muted-foreground flex items-center gap-2 text-sm'>
//           {icon}
//           <span>{label}</span>
//         </div>
//         <div className='flex items-center gap-2'>
//           <span className='text-foreground text-right text-sm font-medium'>
//             {value}
//           </span>
//           {copyable && (
//             <button
//               onClick={() => handleCopy(String(value), label)}
//               className='text-muted-foreground hover:text-foreground transition-colors'
//             >
//               <Copy className='h-3.5 w-3.5' />
//             </button>
//           )}
//         </div>
//       </div>
//     );
//   };

//   return (
//     <ResponsiveModal open={isOpen} onOpenChange={onClose}>
//       <ResponsiveModalContent
//         side='bottom'
//         className='max-h-[85vh] border-white bg-white backdrop-blur-3xl sm:max-h-[90vh]'
//       >
//         <ResponsiveModalHeader className='border-border/40 border-b px-4 py-3'>
//           <ResponsiveModalTitle className='flex items-center gap-2 text-lg font-semibold'>
//             <DollarSign className='h-5 w-5' />
//             <span>Transaction Details</span>
//           </ResponsiveModalTitle>
//         </ResponsiveModalHeader>

//         <ScrollArea className='h-[calc(85vh-120px)]'>
//           <div className='space-y-6 px-2 py-4'>
//             <ScrollArea className='overflow-hidden'>
//               {/* Status & Type */}
//               <section className='space-y-3'>
//                 <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
//                   Status & Type
//                 </h3>
//                 <div className='flex flex-wrap gap-3'>
//                   <Badge
//                     variant='outline'
//                     className={`flex items-center gap-1.5 font-medium capitalize ${statusColor}`}
//                   >
//                     <StatusIcon className='h-3.5 w-3.5' />
//                     {transaction.status.toLowerCase()}
//                   </Badge>
//                   <Badge
//                     variant='outline'
//                     className={`font-medium capitalize ${typeColor}`}
//                   >
//                     {transaction.type.replace(/_/g, ' ').toLowerCase()}
//                   </Badge>
//                 </div>
//               </section>

//               {/* Amount */}
//               <section className='space-y-3'>
//                 <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
//                   Amount Details
//                 </h3>
//                 <div className='border-border/40 bg-muted/20 space-y-2 rounded-lg border p-3'>
//                   <div className='flex items-center justify-between'>
//                     <span className='text-muted-foreground text-sm'>
//                       Amount
//                     </span>
//                     <div className='flex items-center gap-2'>
//                       {isPositive ? (
//                         <ArrowUp className='h-4 w-4 text-green-500' />
//                       ) : (
//                         <ArrowDown className='h-4 w-4 text-red-500' />
//                       )}
//                       <span
//                         className={`text-lg font-bold ${
//                           isPositive
//                             ? 'text-green-600 dark:text-green-400'
//                             : 'text-red-600 dark:text-red-400'
//                         }`}
//                       >
//                         {getAmountPrefix(transaction.type)}
//                         {formatAmount(transaction.amount)}{' '}
//                         {transaction.currency}
//                       </span>
//                     </div>
//                   </div>
//                   {transaction.fee &&
//                     (typeof transaction.fee === 'number'
//                       ? transaction.fee > 0
//                       : Number(transaction.fee) > 0) && (
//                       <div className='flex items-center justify-between'>
//                         <span className='text-muted-foreground text-sm'>
//                           Fee
//                         </span>
//                         <span className='text-sm font-medium'>
//                           -{formatAmount(transaction.fee)}{' '}
//                           {transaction.currency}
//                         </span>
//                       </div>
//                     )}
//                   {transaction.netAmount && (
//                     <div className='border-border/40 flex items-center justify-between border-t pt-2'>
//                       <span className='text-muted-foreground text-sm font-medium'>
//                         Net Amount
//                       </span>
//                       <span className='text-sm font-semibold'>
//                         {formatAmount(transaction.netAmount)}{' '}
//                         {transaction.currency}
//                       </span>
//                     </div>
//                   )}
//                   {transaction.commissionAmount &&
//                     (typeof transaction.commissionAmount === 'number'
//                       ? transaction.commissionAmount > 0
//                       : Number(transaction.commissionAmount) > 0) && (
//                       <div className='flex items-center justify-between'>
//                         <span className='text-muted-foreground text-sm'>
//                           Commission
//                         </span>
//                         <span className='text-sm font-medium'>
//                           {formatAmount(transaction.commissionAmount)}{' '}
//                           {transaction.currency}
//                         </span>
//                       </div>
//                     )}
//                   {transaction.commissionRate && (
//                     <div className='flex items-center justify-between'>
//                       <span className='text-muted-foreground text-sm'>
//                         Commission Rate
//                       </span>
//                       <span className='text-sm font-medium'>
//                         {transaction.commissionRate} bps
//                       </span>
//                     </div>
//                   )}
//                 </div>
//               </section>

//               {/* Transaction Identifiers */}
//               <section className='space-y-3'>
//                 <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
//                   Transaction Identifiers
//                 </h3>
//                 <div className='border-border/40 space-y-2 rounded-lg border p-3'>
//                   {renderDetailRow(
//                     'Transaction ID',
//                     transaction.id,
//                     true,
//                     <Hash className='h-4 w-4' />
//                   )}
//                   {renderDetailRow(
//                     'Reference ID',
//                     transaction.referenceId,
//                     true,
//                     <Hash className='h-4 w-4' />
//                   )}
//                   {renderDetailRow(
//                     'TRX ID',
//                     transaction.trxId,
//                     true,
//                     <Hash className='h-4 w-4' />
//                   )}
//                   {renderDetailRow(
//                     'Provider TXN ID',
//                     transaction.providerTxnId,
//                     true,
//                     <Hash className='h-4 w-4' />
//                   )}
//                   {renderDetailRow(
//                     'Idempotency Key',
//                     transaction.idempotencyKey,
//                     true,
//                     <Hash className='h-4 w-4' />
//                   )}
//                 </div>
//               </section>

//               {/* Transaction Information */}
//               <section className='space-y-3'>
//                 <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
//                   Transaction Information
//                 </h3>
//                 <div className='border-border/40 space-y-2 rounded-lg border p-3'>
//                   {renderDetailRow(
//                     'Channel',
//                     transaction.channel || 'N/A',
//                     false,
//                     <Info className='h-4 w-4' />
//                   )}
//                   {renderDetailRow(
//                     'Description',
//                     transaction.description || 'N/A',
//                     false
//                   )}
//                   {transaction.failureReason &&
//                     renderDetailRow(
//                       'Failure Reason',
//                       transaction.failureReason,
//                       false,
//                       <XCircle className='h-4 w-4 text-red-500' />
//                     )}
//                 </div>
//               </section>

//               {/* User Information */}
//               {transaction.wallet?.user && (
//                 <section className='space-y-3'>
//                   <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
//                     User Information
//                   </h3>
//                   <div className='border-border/40 space-y-2 rounded-lg border p-3'>
//                     {renderDetailRow(
//                       'Name',
//                       transaction.wallet.user.name || 'N/A',
//                       false
//                     )}
//                     {renderDetailRow(
//                       'Username',
//                       transaction.wallet.user.username || 'N/A',
//                       false
//                     )}
//                     {renderDetailRow(
//                       'Email',
//                       transaction.wallet.user.email || 'N/A',
//                       false
//                     )}
//                   </div>
//                 </section>
//               )}

//               {/* Agent Information */}
//               {transaction.agent?.user && (
//                 <section className='space-y-3'>
//                   <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
//                     Agent Information
//                   </h3>
//                   <div className='border-border/40 space-y-2 rounded-lg border p-3'>
//                     {renderDetailRow(
//                       'Name',
//                       transaction.agent.user.name || 'N/A',
//                       false
//                     )}
//                     {renderDetailRow(
//                       'Username',
//                       transaction.agent.user.username || 'N/A',
//                       false
//                     )}
//                     {renderDetailRow(
//                       'Email',
//                       transaction.agent.user.email || 'N/A',
//                       false
//                     )}
//                   </div>
//                 </section>
//               )}

//               {/* Timestamps */}
//               <section className='space-y-3'>
//                 <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
//                   Timestamps
//                 </h3>
//                 <div className='border-border/40 space-y-2 rounded-lg border p-3'>
//                   {renderDetailRow(
//                     'Created At',
//                     format(
//                       new Date(transaction.createdAt),
//                       'MMM dd, yyyy hh:mm a'
//                     ),
//                     false,
//                     <Calendar className='h-4 w-4' />
//                   )}
//                   {renderDetailRow(
//                     'Updated At',
//                     format(
//                       new Date(transaction.updatedAt),
//                       'MMM dd, yyyy hh:mm a'
//                     ),
//                     false,
//                     <Calendar className='h-4 w-4' />
//                   )}
//                   {transaction.processedAt &&
//                     renderDetailRow(
//                       'Processed At',
//                       format(
//                         new Date(transaction.processedAt),
//                         'MMM dd, yyyy hh:mm a'
//                       ),
//                       false,
//                       <CheckCircle2 className='h-4 w-4' />
//                     )}
//                 </div>
//               </section>

//               {/* Metadata */}
//               {transaction.metadata && (
//                 <section className='space-y-3'>
//                   <h3 className='text-muted-foreground text-xs font-semibold tracking-wider uppercase'>
//                     Additional Metadata
//                   </h3>
//                   <div className='border-border/40 bg-muted/20 rounded-lg border p-3'>
//                     <pre className='text-muted-foreground overflow-x-auto text-xs'>
//                       {JSON.stringify(transaction.metadata, null, 2)}
//                     </pre>
//                   </div>
//                 </section>
//               )}
//               <ScrollBar orientation='horizontal' />
//             </ScrollArea>
//           </div>
//         </ScrollArea>
//       </ResponsiveModalContent>
//     </ResponsiveModal>
//   );
// }

'use client';

import { Badge } from '@/components/ui/badge';
import {
  ResponsiveModal,
  ResponsiveModalContent,
  ResponsiveModalHeader,
  ResponsiveModalTitle
} from '@/components/ui/responsive-modal';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { copyToClipboard } from '@/lib/copy';
import {
  Transaction,
  TransactionStatus,
  TransactionType
} from '@prisma/client';
import { format } from 'date-fns';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Info,
  XCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface TransactionDetailsModalProps {
  transaction: Transaction & {
    wallet?: {
      user?: {
        name: string | null;
        username: string | null;
        email: string | null;
      };
    };
    agent?: {
      user?: {
        name: string | null;
        username: string | null;
        email: string | null;
      };
    };
  };
  isOpen: boolean;
  onClose: () => void;
}

/* ---------------- Helper Functions ---------------- */

const getTransactionTypeColor = (type: TransactionType) => {
  switch (type) {
    case 'DEPOSIT':
    case 'WIN':
    case 'JACKPOT':
    case 'AGENT_TOP_UP':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300';
    case 'WITHDRAWAL':
    case 'BET':
      return 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300';
    case 'BONUS':
    case 'AGENT_COMMISSION':
      return 'bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300';
    case 'REFUND':
    case 'ROLLBACK':
      return 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300';
    case 'ADJUSTMENT':
    case 'AGENT_PAYOUT':
      return 'bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300';
    default:
      return 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300';
  }
};

const getStatusConfig = (status: TransactionStatus) => {
  switch (status) {
    case 'SUCCESS':
      return { Icon: CheckCircle2, color: 'text-green-600' };
    case 'FAILED':
    case 'CANCELLED':
      return { Icon: XCircle, color: 'text-red-600' };
    case 'PENDING':
      return { Icon: Info, color: 'text-yellow-500' };
    default:
      return { Icon: Info, color: 'text-gray-500' };
  }
};

const formatAmount = (amount: any) => {
  let num = 0;
  if (typeof amount === 'string') num = parseFloat(amount);
  else if (typeof amount === 'object' && amount?.toNumber)
    num = amount.toNumber();
  else if (typeof amount === 'number') num = amount;
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

/* ---------------- Component ---------------- */

export function TransactionDetailsModal({
  transaction,
  isOpen,
  onClose
}: TransactionDetailsModalProps) {
  const { Icon: StatusIcon, color: statusColor } = getStatusConfig(
    transaction.status
  );
  const typeColor = getTransactionTypeColor(transaction.type);

  const isPositive = [
    'DEPOSIT',
    'WIN',
    'BONUS',
    'REFUND',
    'JACKPOT',
    'AGENT_TOP_UP'
  ].includes(transaction.type);

  const handleCopy = async (text: string, label: string) => {
    await copyToClipboard(text);
    toast.success(`${label} copied`);
  };

  const DetailRow = ({
    label,
    value,
    copyable = false
  }: {
    label: string;
    value?: string | number | null;
    copyable?: boolean;
  }) =>
    value ? (
      <div className='border-border/20 flex items-center justify-between border-b py-1.5 text-sm'>
        <span className='text-muted-foreground'>{label}</span>
        <div className='flex items-center gap-2'>
          <span className='text-foreground font-medium'>{value}</span>
          {copyable && (
            <button
              onClick={() => handleCopy(String(value), label)}
              className='hover:text-primary transition-colors'
            >
              <Copy className='h-3.5 w-3.5' />
            </button>
          )}
        </div>
      </div>
    ) : null;

  return (
    <ResponsiveModal open={isOpen} onOpenChange={onClose}>
      <ResponsiveModalContent className='from-background to-muted/40 border-border/40 max-h-[90vh] rounded-t-2xl border bg-gradient-to-b shadow-2xl backdrop-blur-2xl'>
        <ResponsiveModalHeader className='border-border/40 bg-muted/10 border-b px-4 py-3'>
          <ResponsiveModalTitle className='flex items-center gap-2 text-lg font-semibold'>
            <div className='flex items-center gap-1'>
              <h1>Transaction Details</h1>
              <Badge
                variant='outline'
                className={`text-xs font-medium capitalize ${statusColor}`}
              >
                {transaction.type.replace(/_/g, ' ').toLowerCase()}
              </Badge>

              <Badge
                variant='outline'
                className={`text-xs font-medium capitalize ${typeColor}`}
              >
                <StatusIcon className={`h-4 w-4 ${statusColor}`} />
                <span className='capitalize'>
                  {transaction.status.toLowerCase()}
                </span>
              </Badge>
            </div>
          </ResponsiveModalTitle>
        </ResponsiveModalHeader>

        <ScrollArea className='h-[calc(90vh-120px)]'>
          <div className='space-y-6 p-4'>
            {/* -------- Summary Card -------- */}
            <div className='dark:bg-background/60 border-border/50 flex flex-col justify-between gap-4 rounded-2xl border bg-white/70 p-4 shadow-sm backdrop-blur-md sm:flex-row'>
              <div>
                <h3 className='text-muted-foreground mb-1 text-xs font-semibold tracking-wide uppercase'>
                  Transaction Amount
                </h3>
                <div className='flex items-center gap-2'>
                  {isPositive ? (
                    <ArrowUp className='h-4 w-4 text-green-500' />
                  ) : (
                    <ArrowDown className='h-4 w-4 text-red-500' />
                  )}
                  <span
                    className={`text-xl font-bold ${
                      isPositive
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {isPositive ? '+' : '-'}
                    {formatAmount(transaction.amount)}{' '}
                    <span className='text-sm'>{transaction.currency}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* -------- Amount Breakdown -------- */}
            <section>
              <h4 className='text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase'>
                Amount Breakdown
              </h4>
              <div className='border-border/40 bg-muted/10 grid grid-cols-1 gap-3 rounded-xl border p-3'>
                {transaction.fee && (
                  <DetailRow
                    label='Fee'
                    value={`-${formatAmount(transaction.fee)} ${transaction.currency}`}
                  />
                )}
                {transaction.netAmount && (
                  <DetailRow
                    label='Net Amount'
                    value={`${formatAmount(transaction.netAmount)} ${transaction.currency}`}
                  />
                )}
                {transaction.commissionAmount && (
                  <DetailRow
                    label='Commission'
                    value={`${formatAmount(transaction.commissionAmount)} ${transaction.currency}`}
                  />
                )}
                {transaction.commissionRate && (
                  <DetailRow
                    label='Commission Rate'
                    value={`${transaction.commissionRate} bps`}
                  />
                )}
              </div>
            </section>

            {/* -------- Identifiers -------- */}
            <section>
              <h4 className='text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase'>
                Identifiers
              </h4>
              <div className='border-border/40 bg-muted/10 space-y-1.5 rounded-xl border p-3'>
                <DetailRow
                  label='Transaction ID'
                  value={transaction.id}
                  copyable
                />
                <DetailRow
                  label='Reference ID'
                  value={transaction.referenceId}
                  copyable
                />
                <DetailRow label='TRX ID' value={transaction.trxId} copyable />
                <DetailRow
                  label='Provider TXN ID'
                  value={transaction.providerTxnId}
                  copyable
                />
                <DetailRow
                  label='Idempotency Key'
                  value={transaction.idempotencyKey}
                  copyable
                />
              </div>
            </section>

            {/* -------- User & Agent -------- */}
            <section className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
              {transaction.wallet?.user && (
                <div className='border-border/40 bg-muted/10 rounded-xl border p-3'>
                  <h4 className='text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase'>
                    User Info
                  </h4>
                  <DetailRow
                    label='Name'
                    value={transaction.wallet.user.name}
                  />
                  <DetailRow
                    label='Username'
                    value={transaction.wallet.user.username}
                  />
                  <DetailRow
                    label='Email'
                    value={transaction.wallet.user.email}
                  />
                </div>
              )}
              {transaction.agent?.user && (
                <div className='border-border/40 bg-muted/10 rounded-xl border p-3'>
                  <h4 className='text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase'>
                    Agent Info
                  </h4>
                  <DetailRow label='Name' value={transaction.agent.user.name} />
                  <DetailRow
                    label='Username'
                    value={transaction.agent.user.username}
                  />
                  <DetailRow
                    label='Email'
                    value={transaction.agent.user.email}
                  />
                </div>
              )}
            </section>

            {/* -------- Timestamps -------- */}
            <section>
              <h4 className='text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase'>
                Timestamps
              </h4>
              <div className='border-border/40 bg-muted/10 grid gap-2 rounded-xl border p-3'>
                <DetailRow
                  label='Created At'
                  value={format(
                    new Date(transaction.createdAt),
                    'MMM dd, yyyy hh:mm a'
                  )}
                />
                <DetailRow
                  label='Updated At'
                  value={format(
                    new Date(transaction.updatedAt),
                    'MMM dd, yyyy hh:mm a'
                  )}
                />
                {transaction.processedAt && (
                  <DetailRow
                    label='Processed At'
                    value={format(
                      new Date(transaction.processedAt),
                      'MMM dd, yyyy hh:mm a'
                    )}
                  />
                )}
              </div>
            </section>

            {/* -------- Description / Failure -------- */}
            {(transaction.description || transaction.failureReason) && (
              <section>
                <h4 className='text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase'>
                  Description & Status Notes
                </h4>
                <div className='border-border/40 bg-muted/10 space-y-2 rounded-xl border p-3 text-sm'>
                  {transaction.description && (
                    <p>
                      <span className='text-muted-foreground font-medium'>
                        Description:{' '}
                      </span>
                      {transaction.description}
                    </p>
                  )}
                  {transaction.failureReason && (
                    <p className='text-red-500'>
                      <span className='font-medium'>Failure Reason: </span>
                      {transaction.failureReason}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* -------- Metadata -------- */}
            {transaction.metadata && (
              <section>
                <h4 className='text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase'>
                  Additional Metadata
                </h4>
                <div className='border-border/40 bg-muted/10 overflow-x-auto rounded-xl border p-3'>
                  <pre className='text-muted-foreground text-xs whitespace-pre-wrap'>
                    {JSON.stringify(transaction.metadata, null, 2)}
                  </pre>
                </div>
              </section>
            )}
          </div>
          <ScrollBar orientation='horizontal' />
        </ScrollArea>
      </ResponsiveModalContent>
    </ResponsiveModal>
  );
}
