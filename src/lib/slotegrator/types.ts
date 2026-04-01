// Slotegrator API Types

import { Currency } from '@prisma/client';

export interface SlotegratorHeaders {
  'X-Merchant-Id': string;
  'X-Timestamp': string;
  'X-Nonce': string;
  'X-Sign': string;
}

export interface SlotegratorGame {
  uuid: string;
  name: string;
  image: string;
  type: string;
  provider: string;
  technology: string;
  has_lobby: number;
  is_mobile: number;
  has_freespins: number;
  has_tables: number;
  freespin_valid_until_full_day?: number;
  label?: string;
  tags?: Array<{
    code: string;
    label: string;
    category?: string;
  }>;
  parameters?: {
    rtp?: number;
    volatility?: string;
    reels_count?: string;
    lines_count?: number;
  };
  images?: Array<{
    name: string;
    file: string;
    url: string;
    type: string;
  }>;
  related_games?: Array<{
    uuid: string;
    is_mobile: number;
  }>;
}

export interface SlotegratorResponse<T> {
  items?: T[];
  _links?: {
    self: { href: string };
    next?: { href: string };
    last?: { href: string };
  };
  _meta?: {
    totalCount: number;
    pageCount: number;
    currentPage: number;
    perPage: number;
  };
}

export interface SelfValidateResponse {
  success: boolean;
  log: string[];
  status?: number;
}

export interface RollbackTransaction {
  action: 'bet' | 'win' | 'refund';
  amount: string;
  transaction_id: string; // Aggregator's original transaction ID
  type: string;
}
export interface CallbackRequest {
  action: 'balance' | 'bet' | 'win' | 'refund' | 'rollback';
  player_id: string;
  currency: Currency;
  session_id?: string;
  transaction_id?: string; // Aggregator's transaction ID

  // For Bet/Win/Refund
  amount?: string;
  game_uuid?: string;
  round_id?: string;
  type?: string; // 'bet', 'tip', 'freespin', 'jackpot'
  freespin_id?: string;
  quantity?: string;
  finished?: string; // 'true' or 'false'

  // For Refund
  bet_transaction_id?: string; // ID of the transaction to be refunded

  // For Rollback
  rollback_transactions?: RollbackTransaction[];
  provider_round_id?: string;
}

export interface CallbackResponse {
  balance: number;
  transaction_id?: string;
  rollback_transactions?: string[]; // Only for rollback
}

export interface CallbackError {
  error_code: string;
  error_description: string;
}

export interface GameTagResponse {
  code: string;
  label: string;
  category?: {
    code: string;
    label: string;
  };
}

export interface JackpotResponse {
  name: string | null;
  amount: string;
  currency: string;
  provider: string;
}

export interface MerchantLimitResponse {
  amount: string;
  currency: string;
  providers: string[];
}

export interface FreespinLimitResponse {
  quantity: number;
  currency: string;
  providers: string[];
}

export interface FreevoucherSetRequest {
  player_id: string;
  title: string;
  currency: string;
  initial_balance: number;
  max_winnings: number;
  valid_until: number;
  voucher_id: string;
  table_ids: string[];
  short_terms?: string;
  terms_and_conds?: string;
}

export interface FreevoucherGetResponse {
  player_id: string;
  voucher_id: string;
  currency: string;
  valid_from: number;
  valid_until: number;
  title: string;
  state: string;
  playable: number;
  winnings: number;
}
