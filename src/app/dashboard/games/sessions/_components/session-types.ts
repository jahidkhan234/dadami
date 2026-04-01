export type SessionTransaction = {
  id: string;
  type: string | null;
  status: string | null;
  amount: number | null;
  createdAt: Date;
  description: string | null;
};

export type SessionUser = {
  id: string;
  name: string | null;
  username: string | null;
  email: string | null;
};

export type SessionGame = {
  uuid: string;
  name: string;
  provider: string | null;
};

export type SessionBaseRow = {
  id: string;
  sessionId: string;
  status: string;
  currency: string;
  createdAt: Date;
  expiresAt: Date;
  completedAt: Date | null;
  lastActivityAt: Date | null;
  user: SessionUser;
  game: SessionGame;
  transactions: SessionTransaction[];
  totalTransactions: number;
};

export type ActiveSessionRow = SessionBaseRow & {
  durationMs: number;
  isLongRunning: boolean;
};

export type SessionHistoryRow = SessionBaseRow & {
  durationMs: number | null;
};

export type SessionStatusFilter =
  | 'active'
  | 'completed'
  | 'timeout'
  | 'terminated'
  | 'archived';
