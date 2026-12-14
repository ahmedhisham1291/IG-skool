// A tab or a screen under a stack stays mounted while another one is in front, so its queries
// never mount again. When it comes back into focus, stale queries on screen refetch, with the
// same rules as the app returning to the front: a query that opts out of focus refetches
// (`refetchOnWindowFocus: false`, like an exam start) or is still fresh is left alone.
import { useQueryClient } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';

export function useRefreshOnFocus(): void {
  const queryClient = useQueryClient();
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      queryClient.getQueryCache().onFocus();
    }, [queryClient]),
  );
}
