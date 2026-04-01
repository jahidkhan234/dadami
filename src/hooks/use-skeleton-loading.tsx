'use client';

import { useEffect, useState } from 'react';

interface UseSkeletonLoadingOptions {
  delay?: number;
  minDuration?: number;
}

export function useSkeletonLoading(
  isLoading: boolean,
  options: UseSkeletonLoadingOptions = {}
) {
  const { delay = 0, minDuration = 500 } = options;
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);

  useEffect(() => {
    if (isLoading) {
      setStartTime(Date.now());
      const timer = setTimeout(() => {
        setShowSkeleton(true);
      }, delay);

      return () => clearTimeout(timer);
    } else {
      if (startTime) {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, minDuration - elapsed);

        setTimeout(() => {
          setShowSkeleton(false);
          setStartTime(null);
        }, remaining);
      } else {
        setShowSkeleton(false);
      }
    }
  }, [isLoading, delay, minDuration, startTime]);

  return showSkeleton;
}

// Predefined skeleton loading states
export const SKELETON_STATES = {
  DASHBOARD: 'dashboard',
  TABLE: 'table',
  CARD: 'card',
  FORM: 'form',
  LIST: 'list'
} as const;

export type SkeletonState =
  (typeof SKELETON_STATES)[keyof typeof SKELETON_STATES];

export function useSkeletonState(
  state: SkeletonState,
  isLoading: boolean,
  options?: UseSkeletonLoadingOptions
) {
  const showSkeleton = useSkeletonLoading(isLoading, options);

  return {
    showSkeleton,
    state,
    isLoading
  };
}
