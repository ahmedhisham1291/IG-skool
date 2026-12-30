import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchReminder, saveReminder } from '../api/plan';
import type { Reminder } from '../model/reminder';

export const reminderKeys = {
  kid: (kidId: string) => ['reminder', kidId] as const,
};

export function useReminder(kidId: string) {
  return useQuery({
    queryKey: reminderKeys.kid(kidId),
    queryFn: () => fetchReminder(kidId),
    enabled: kidId !== '',
  });
}

export function useSaveReminder(kidId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reminder: Reminder) => saveReminder(kidId, reminder),
    onSuccess: (_answer, reminder) => queryClient.setQueryData(reminderKeys.kid(kidId), reminder),
  });
}
