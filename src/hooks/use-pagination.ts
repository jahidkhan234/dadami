import { useMemo } from 'react';

interface UsePaginationProps {
  currentPage: number;
  totalPages: number;
  paginationItemsToDisplay?: number;
}

export function usePagination({
  currentPage,
  totalPages,
  paginationItemsToDisplay = 5
}: UsePaginationProps) {
  const { pages, showLeftEllipsis, showRightEllipsis } = useMemo(() => {
    if (totalPages <= paginationItemsToDisplay) {
      // Show all pages if total pages is less than or equal to items to display
      return {
        pages: Array.from({ length: totalPages }, (_, i) => i + 1),
        showLeftEllipsis: false,
        showRightEllipsis: false
      };
    }

    const half = Math.floor(paginationItemsToDisplay / 2);
    let start = Math.max(1, currentPage - half);
    let end = Math.min(totalPages, start + paginationItemsToDisplay - 1);

    // Adjust start if we're near the end
    if (end - start + 1 < paginationItemsToDisplay) {
      start = Math.max(1, end - paginationItemsToDisplay + 1);
    }

    const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

    return {
      pages,
      showLeftEllipsis: start > 1,
      showRightEllipsis: end < totalPages
    };
  }, [currentPage, totalPages, paginationItemsToDisplay]);

  return {
    pages,
    showLeftEllipsis,
    showRightEllipsis
  };
}
