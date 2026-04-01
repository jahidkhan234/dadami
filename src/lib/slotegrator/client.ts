// lib/slotegrator/client.ts

import { generateSlotegratorHeaders } from './sign';
import type {
  FreespinLimitResponse,
  JackpotResponse,
  MerchantLimitResponse,
  SelfValidateResponse,
  SlotegratorGame,
  SlotegratorResponse
} from './types';

/**
 * Slotegrator API Client
 * Handles all outgoing requests to Slotegrator API
 */
export class SlotegratorClient {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    const resolvedBaseUrl = baseUrl ?? process.env.SLOTEGRATOR_BASE_URL;
    if (!resolvedBaseUrl) {
      throw new Error('SLOTEGRATOR_BASE_URL not configured');
    }
    this.baseUrl = resolvedBaseUrl;
  }

  /**
   * Make authenticated request to Slotegrator API
   */
  private async request<T>(
    endpoint: string,
    options: {
      method?: 'GET' | 'POST';
      params?: Record<string, unknown>;
      body?: Record<string, unknown>;
    } = {}
  ): Promise<T> {
    const { method = 'GET', params = {}, body } = options;

    // Generate authentication headers (body or params used for signature)
    const authHeaders = generateSlotegratorHeaders(body || params);

    const url = new URL(`${this.baseUrl}${endpoint}`);

    // Add query params for GET requests
    if (method === 'GET' && Object.keys(params).length > 0) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, String(value));
        }
      });
    }

    const requestOptions: RequestInit = {
      method,
      headers: {
        ...authHeaders,
        'Content-Type': 'application/x-www-form-urlencoded'
      } as Record<string, string> // Type assertion for headers
    };

    // Add body for POST requests (FIXED: Manual encoding for consistency)
    if (method === 'POST' && body) {
      const sortedBodyEntries = Object.entries(body)
        .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
        .map(
          ([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`
        );

      requestOptions.body = sortedBodyEntries.join('&');
    }

    const response = await fetch(url.toString(), requestOptions);

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Slotegrator API error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  // --- Public API Methods ---
  async getGames(
    params: {
      page?: number;
      expand?: string;
      per_page?: number;
      perPage?: number;
    } = {}
  ): Promise<SlotegratorResponse<SlotegratorGame>> {
    const query: Record<string, unknown> = { ...params };
    if (query.perPage !== undefined) {
      query['per-page'] = query.perPage;
      delete query.perPage;
    }
    if (query.per_page !== undefined) {
      query['per-page'] = query.per_page;
      delete query.per_page;
    }
    return this.request<SlotegratorResponse<SlotegratorGame>>('/games', {
      method: 'GET',
      params: query
    });
  }

  async getGameLobby(params: {
    game_uuid: string;
    currency: string;
    technology?: string;
  }) {
    return this.request('/games/lobby', { method: 'GET', params });
  }

  async initGame(params: {
    game_uuid: string;
    player_id: string;
    player_name: string;
    currency: string;
    session_id: string;
    device?: 'desktop' | 'mobile';
    return_url?: string;
    language?: string;
    email?: string;
    lobby_data?: string;
  }): Promise<{ url: string }> {
    return this.request('/games/init', { method: 'POST', body: params });
  }

  async initDemoGame(params: {
    game_uuid: string;
    device?: 'desktop' | 'mobile';
    return_url?: string;
    language?: string;
  }): Promise<{ url: string }> {
    return this.request('/games/init-demo', { method: 'POST', body: params });
  }

  async getLimits(): Promise<MerchantLimitResponse[]> {
    return this.request('/limits', { method: 'GET' });
  }
  async getFreespinLimits(): Promise<FreespinLimitResponse[]> {
    return this.request('/limits/freespin', { method: 'GET' });
  }
  async getJackpots(): Promise<JackpotResponse[]> {
    return this.request('/jackpots', { method: 'GET' });
  }

  async getFreespinBets(params: { game_uuid: string; currency: string }) {
    return this.request('/freespins/bets', { method: 'GET', params });
  }

  async setFreespin(params: {
    player_id: string;
    player_name: string;
    currency: string;
    quantity: number;
    valid_from: number;
    valid_until: number;
    freespin_id: string;
    game_uuid: string;
    bet_id?: number;
    total_bet_id?: number;
    denomination?: number;
  }) {
    return this.request('/freespins/set', { method: 'POST', body: params });
  }

  async getFreespin(freespin_id: string) {
    return this.request('/freespins/get', {
      method: 'GET',
      params: { freespin_id }
    });
  }
  async cancelFreespin(freespin_id: string) {
    return this.request('/freespins/cancel', {
      method: 'POST',
      body: { freespin_id }
    });
  }

  async setFreevoucher(params: {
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
  }) {
    return this.request('/freevouchers/set', { method: 'POST', body: params });
  }

  async getFreevoucher(voucher_id: string) {
    return this.request('/freevouchers/get', {
      method: 'GET',
      params: { voucher_id }
    });
  }
  async cancelFreevoucher(params: {
    voucher_id: string;
    reason: 'Canceled' | 'Forfeited';
  }) {
    return this.request('/freevouchers/cancel', {
      method: 'POST',
      body: params
    });
  }

  async selfValidate(): Promise<SelfValidateResponse> {
    return this.request('/self-validate', { method: 'POST', body: {} });
  }
}

export const slotegratorClient = new SlotegratorClient();

export function getSlotegratorClient(
  baseUrl?: string,
  options?: { allowMissing?: boolean }
): SlotegratorClient | null {
  try {
    if (baseUrl) return new SlotegratorClient(baseUrl);
    return slotegratorClient;
  } catch (error) {
    if (options?.allowMissing) return null;
    throw error;
  }
}
