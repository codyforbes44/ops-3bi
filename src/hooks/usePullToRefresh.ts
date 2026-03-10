import { useCallback, useRef, useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function usePullToRefresh(queryKey?: string[]) {
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const startY = useRef(0);
  const pulling = useRef(false);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    if (queryKey) {
      await queryClient.invalidateQueries({ queryKey });
    } else {
      await queryClient.invalidateQueries();
    }
    setTimeout(() => setIsRefreshing(false), 600);
  }, [queryClient, queryKey]);

  const bindPullToRefresh = useCallback(
    (element: HTMLElement | null) => {
      if (!element) return;

      const handleTouchStart = (e: TouchEvent) => {
        if (element.scrollTop === 0) {
          startY.current = e.touches[0].clientY;
          pulling.current = true;
        }
      };

      const handleTouchEnd = (e: TouchEvent) => {
        if (!pulling.current) return;
        const diff = e.changedTouches[0].clientY - startY.current;
        if (diff > 80) onRefresh();
        pulling.current = false;
      };

      element.addEventListener("touchstart", handleTouchStart, { passive: true });
      element.addEventListener("touchend", handleTouchEnd, { passive: true });
      return () => {
        element.removeEventListener("touchstart", handleTouchStart);
        element.removeEventListener("touchend", handleTouchEnd);
      };
    },
    [onRefresh]
  );

  return { isRefreshing, onRefresh, bindPullToRefresh };
}
