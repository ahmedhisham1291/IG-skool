// With "System" chosen, the app takes the phone's look when the phone changes it (docs/adr/0169).
// The change needs a restart, so it waits for one of the tab screens: nobody loses an exam, a
// video or a half-filled form.
import { usePathname } from 'expo-router';
import { reloadAsync } from 'expo-updates';
import { useEffect } from 'react';
import { Appearance, AppState } from 'react-native';
import { readAppearance, themeOf } from '@/lib/appearance';
import { currentTheme } from '@/ui';

const TAB_SCREEN =
  /^\/(?:kid(?:\/(?:progress|inbox|me))?|parent(?:\/(?:inbox|settings))?|teacher(?:\/(?:inbox|me))?)$/;

/** iOS shows a sleeping app in both looks for its pictures; the true one is back by then. */
const SETTLE_MS = 600;

export function useFollowPhone() {
  const pathname = usePathname();
  useEffect(() => {
    if (!TAB_SCREEN.test(pathname)) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (AppState.currentState !== 'active') return;
        if (themeOf(readAppearance()) === currentTheme) return;
        void reloadAsync().catch(() => undefined);
      }, SETTLE_MS);
    };
    check();
    const changed = Appearance.addChangeListener(check);
    const woke = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      clearTimeout(timer);
      changed.remove();
      woke.remove();
    };
  }, [pathname]);
}
