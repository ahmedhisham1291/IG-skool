// The phone's push permission as a query, read again whenever the app comes back to the front
// (the person may have changed it in the phone's settings).
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { pushDevice } from '../api/device';
import { inboxKeys } from '../api/keys';

export function usePushPermission() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void queryClient.invalidateQueries({ queryKey: inboxKeys.permission() });
      }
    });
    return () => subscription.remove();
  }, [queryClient]);
  return useQuery({
    queryKey: inboxKeys.permission(),
    queryFn: () => pushDevice.getPermission(),
    staleTime: Infinity,
    retry: false,
  });
}

/** Shows the system dialog; the answer replaces the cached permission. */
export function useRequestPermission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => pushDevice.requestPermission(),
    onSuccess: (permission) => queryClient.setQueryData(inboxKeys.permission(), permission),
  });
}
