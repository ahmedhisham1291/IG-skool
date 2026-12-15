// Where the lab screen lives (app/(kid)/(study)/kid/lab/[slug].tsx), and how it is shown.
import type { Href, NativeStackNavigationOptions } from 'expo-router';

export const labRoutes = {
  lab: (slug: string) => `/kid/lab/${encodeURIComponent(slug)}` as Href,
};

/**
 * The lab closes from its X only (docs/adr/0082): no edge swipe back and no full-screen swipe
 * back (on by default from iOS 26), so a drag in the lab never moves the screen. A card, never a
 * sheet, so there is no swipe down either. Android back is handled in the screen.
 */
export const labScreenOptions = {
  presentation: 'card',
  gestureEnabled: false,
  fullScreenGestureEnabled: false,
} as const satisfies NativeStackNavigationOptions;
