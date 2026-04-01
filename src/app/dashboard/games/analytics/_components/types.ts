import type { GameAnalyticsData } from '@/lib/analytics/game-analytics';

export type AnalyticsData = GameAnalyticsData;
export type AnalyticsOverview = GameAnalyticsData['overview'];
export type AnalyticsChartsData = GameAnalyticsData['charts'];
export type AnalyticsTopGames = GameAnalyticsData['topGames'];
export type AnalyticsProviderStats = GameAnalyticsData['providerStats'];
export type AnalyticsTypeStats = GameAnalyticsData['typeStats'];
export type AnalyticsEngagementData = GameAnalyticsData['engagement'];
export type AnalyticsPerformanceData = GameAnalyticsData['performance'];
