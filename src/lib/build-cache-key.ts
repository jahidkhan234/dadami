interface CacheParams {
  page?: number;
  limit?: number;
  search?: string;
  provider?: string;
  type?: string;
  technology?: string;
  expand?: string;
}

export function buildCacheKey(params: CacheParams) {
  const sorted = Object.entries(params)
    .filter(([_, v]) => v !== undefined && v !== null)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join('|');

  return `slotegrator:games:${sorted || 'all'}`;
}
