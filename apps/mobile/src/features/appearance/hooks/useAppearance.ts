import { useMutation } from '@tanstack/react-query';
import { reloadAsync } from 'expo-updates';
import { keepAppearance, themeOf, type Appearance } from '@/lib/appearance';
import { strings } from '@/strings';
import { currentTheme, toast } from '@/ui';

/** Keeps the choice and, when it changes the theme, starts the app again: every style sheet is
 * made at the start. */
export function useChangeAppearance() {
  return useMutation({
    mutationFn: async (next: Appearance) => {
      keepAppearance(next);
      if (themeOf(next) === currentTheme) return;
      // A development build cannot start itself again: the choice counts from the next start.
      await reloadAsync().catch(() => toast.show(strings.appearance.later, 'success'));
    },
  });
}
