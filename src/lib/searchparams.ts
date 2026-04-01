import {
  createSearchParamsCache,
  createSerializer,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString
} from 'nuqs/server';
import { getSortingStateParser } from './parsers';

export const searchParams = {
  page: parseAsInteger.withDefault(1),
  perPage: parseAsInteger.withDefault(10),
  name: parseAsString,
  gender: parseAsString,
  category: parseAsString,
  // advanced filter
  // filters: getFiltersStateParser().withDefault([]),
  // joinOperator: parseAsStringEnum(['and', 'or']).withDefault('and')
  username: parseAsString,
  isActive: parseAsString.withDefault('true'),
  search: parseAsString.withDefault(''),
  channel: parseAsString,
  status: parseAsString,
  createdAt: parseAsString,
  // Transaction filters
  transactionType: parseAsString,
  dateFrom: parseAsString,
  dateTo: parseAsString,
  minAmount: parseAsString,
  maxAmount: parseAsString,
  userId: parseAsString,
  systemType: parseAsString,
  targetWallet: parseAsString,
  requiresTurnover: parseAsString,
  provider: parseAsArrayOf(parseAsString, ',').withDefault([]),
  type: parseAsArrayOf(parseAsString, ',').withDefault([]),
  technology: parseAsString,
  hasLobby: parseAsString,
  hasFreespins: parseAsString,
  isMobileGame: parseAsString,
  highlights: parseAsArrayOf(parseAsString, ',').withDefault([]),
  campaignStatus: parseAsArrayOf(parseAsString, ',').withDefault([]),
  campaignGame: parseAsString,
  campaignPlayer: parseAsString,
  campaignCreatedFrom: parseAsString,
  campaignCreatedTo: parseAsString,
  campaignValidFrom: parseAsString,
  campaignValidTo: parseAsString,
  sessionStatus: parseAsArrayOf(parseAsString, ',').withDefault([]),
  sessionGame: parseAsString,
  sessionPlayer: parseAsString,
  sessionDateFrom: parseAsString,
  sessionDateTo: parseAsString,
  jackpotProviders: parseAsArrayOf(parseAsString, ',').withDefault([]),
  jackpotCurrencies: parseAsArrayOf(parseAsString, ',').withDefault([]),
  jackpotSearch: parseAsString,
  analyticsStart: parseAsString,
  analyticsEnd: parseAsString,
  analyticsProvider: parseAsString,
  analyticsType: parseAsString,
  analyticsIncludeInactive: parseAsString,
  syncStatus: parseAsArrayOf(parseAsString, ',').withDefault([]),
  sort: getSortingStateParser().withDefault([])
};

export const searchParamsCache = createSearchParamsCache(searchParams);
export const serialize = createSerializer(searchParams);
