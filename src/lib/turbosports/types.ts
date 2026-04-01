export interface TurbosportsRequest {
  requestId: string;
  token: string;
  userId: string;
  currency: string;
}

export interface UserProfileRequest extends TurbosportsRequest {}

export interface UserBalanceRequest extends TurbosportsRequest {}

export interface BetRequest extends TurbosportsRequest {
  type: 1 | 2 | 3 | 5; // 1=place/unsettle, 2=settle, 3=rollback, 5=update
  transactionId: string;
  amount: number;
  coefficient: number;
  gameType: 'sportsbook' | 'turbogames';
  ticketType: 'single' | 'express';
  boosterCoefficient: number;
  bonusId: number | null;
  bonusTemplateId: number | null;
  bonusAmount: number | null;
  ip?: string;
  info?: string;
  subPartnerId?: string | null;
  resultType?: 'won' | 'lost' | 'refund' | 'cashout';
  errorCode?: number;
  metadata?: BetMetadata[];
}

export interface BetMetadata {
  disciplineId: string;
  discipline: string;
  tournamentId: string;
  tournament: string;
  tournamentRegionCode: string;
  eventId: string;
  event: string;
  eventDate: string;
  marketId: string;
  market: string;
  outcomeId: string;
  outcome: string;
  coefficient: number;
  stage: 1 | 2; // 1=prematch, 2=live
}

export interface UserProfileResponse {
  userId: string;
  currency: string;
  name: string;
  email: string;
  phone?: string;
}

export interface UserBalanceResponse {
  userId: string;
  currency: string;
  amount: number;
}

export interface BetResponse {
  transactionId: string;
  transactionTime: Date | string;
}

export interface ErrorResponse {
  code: number;
  message: string;
}

// Error codes from documentation
export const ERROR_CODES = {
  SYSTEM_ERROR: 100,
  INVALID_TOKEN: 1,
  USER_NOT_FOUND: 2,
  INSUFFICIENT_FUNDS: 7,
  RECALCULATION_BLOCKED: 20,
  USER_BLOCKED: 3,
  SELF_EXCLUDED: 4
} as const;
