export type JackpotRow = {
  id: string;
  provider: string;
  name: string | null;
  amount: number;
  currency: string;
  fetchedAt: string;
};

export type ProviderSummary = {
  provider: string;
  totalAmount: number;
  jackpots: JackpotRow[];
};

export type MerchantLimit = {
  amount: number;
  currency: string;
  providers: string[];
};

export type FreespinLimit = {
  quantity: number;
  currency: string;
  providers: string[];
};
