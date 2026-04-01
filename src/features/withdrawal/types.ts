import { Channel, WithdrawalStatus } from '@prisma/client';

export interface WithdrawalWithDetails {
  id: string;
  amount: number;
  channel: Channel;
  status: WithdrawalStatus;
  userAccountNumber: string;
  userAccountName: string;
  bankName: string | null;
  bankRoutingNumber: string | null;
  bankBranch: string | null;
  createdAt: Date;
  user: {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
    phone: string | null;
  };
  assignedAgent: {
    id: string;
    name: string | null;
    username: string | null;
  } | null;
  assignedByAdmin: {
    id: string;
    name: string | null;
    username: string | null;
  } | null;
}
