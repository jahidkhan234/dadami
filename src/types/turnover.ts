import type { Channel, Currency, TurnoverStatus } from '@prisma/client';

export type TurnoverRequirementSummary = {
  id: string;
  status: TurnoverStatus;
  isBonusTurnover: boolean;
  requiredAmount: number;
  fulfilledAmount: number;
  remainingAmount: number;
  multiplier: number;
  currency: Currency;
  createdAt: string;
  completedAt: string | null;
  // Distinct live events tracking
  distinctEventsCount: number;
  minDistinctEvents: number;
  eventsRemaining: number;
  deposit: {
    id: string;
    amount: number;
    channel: Channel | null;
    createdAt: string;
    description: string | null;
  };
};

export type TurnoverSummary = {
  totalRequired: number;
  fulfilledAmount: number;
  remainingAmount: number;
  completedCount: number;
  pendingCount: number;
  // Distinct events summary
  totalDistinctEvents: number;
  minDistinctEventsRequired: number;
  requirements: TurnoverRequirementSummary[];
  nextRequirement: TurnoverRequirementSummary | null;
};
