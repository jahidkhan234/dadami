export type FreespinCampaignRow = {
  id: string;
  freespinId: string;
  userId: string;
  playerName: string;
  currency: string;
  title?: string | null;
  templateKey?: string | null;
  terms?: string | null;
  gameUuid: string;
  quantity: number;
  quantityLeft: number;
  status: string;
  isCanceled: boolean;
  totalWin: number;
  validFrom: Date;
  validUntil: Date;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
  };
  game: {
    uuid: string;
    name: string;
    provider: string | null;
  };
};

export type CampaignStatus = 'active' | 'completed' | 'expired' | 'cancelled';
