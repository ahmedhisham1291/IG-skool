// The light or the dark theme, chosen by the person and kept on this phone (docs/adr/0166). It is
// read before the first style sheet is made, so the read is synchronous; anything unreadable is light.
import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export const APPEARANCES = ['light', 'dark'] as const;
export type Appearance = (typeof APPEARANCES)[number];

const file = () => new File(Paths.document, 'igskool.appearance');

export function readAppearance(): Appearance {
  try {
    // The web build is the gallery: `?theme=dark` shows a page in the dark theme.
    if (Platform.OS === 'web')
      return new URLSearchParams(globalThis.location?.search).get('theme') === 'dark'
        ? 'dark'
        : 'light';
    const kept = file();
    return kept.exists && kept.textSync() === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/** Keeps the choice; it counts from the next start. Throws when the phone cannot keep it. */
export function keepAppearance(appearance: Appearance): void {
  const kept = file();
  kept.create({ overwrite: true });
  kept.writeSync(appearance);
}
