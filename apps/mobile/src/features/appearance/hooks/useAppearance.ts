import { useMutation } from '@tanstack/react-query';
import { reloadAsync } from 'expo-updates';
import { keepAppearance, type Appearance } from '@/lib/appearance';
import { strings } from '@/strings';
import { isDark, toast } from '@/ui';

export const currentAppearance: Appearance = isDark ? 'dark' : 'light';

/** Keeps the choice and starts the app again, since every style sheet is made at the start. */
export function useChangeAppearance() {
  return useMutation({
    mutationFn: async (next: Appearance) => {
      keepAppearance(next);
      // A development build cannot start itself again: the choice counts from the next start.
      await reloadAsync().catch(() => toast.show(strings.appearance.later, 'success'));
    },
  });
}
