export interface GameImage {
  url: string;
  name?: string | null;
  type?: string | null;
}

export interface GameItem {
  uuid: string;
  name: string;
  image?: string | null;
  type?: string | null;
  provider?: string | null;
  technology?: string | null;
  has_freespins?: number;
  has_lobby?: number;
  has_tables?: number;
  is_mobile?: number;
  images?: GameImage[];
}

export interface GamesMeta {
  totalCount?: number;
  pageCount?: number;
  page?: number;
  limit?: number;
}

export interface GamesResponse {
  items?: GameItem[];
  _meta?: GamesMeta;
}
