// The look of the app: the phone's own, light or dark, chosen by the person and kept on this phone
// (docs/adr/0166, 0169). It is read before the first style sheet is made, so the read is
// synchronous; anything unreadable is light.
import { File, Paths } from 'expo-file-system';
import { Appearance as PhoneAppearance, Platform } from 'react-native';

export const APPEARANCES = ['system', 'light', 'dark'] as const;
export type Appearance = (typeof APPEARANCES)[number];
export type Theme = Exclude<Appearance, 'system'>;

const file = () => new File(Paths.document, 'igskool.appearance');

const known = (text: string | null): Appearance =>
  APPEARANCES.find((appearance) => appearance === text) ?? 'light';

/** What the person chose; light until then. */
export function readAppearance(): Appearance {
  try {
    // The web build is the gallery: `?theme=dark` shows a page in the dark theme.
    if (Platform.OS === 'web')
      return known(new URLSearchParams(globalThis.location?.search).get('theme'));
    const kept = file();
    return known(kept.exists ? kept.textSync() : null);
  } catch {
    return 'light';
  }
}

/** The theme a choice asks for now. */
export function themeOf(appearance: Appearance): Theme {
  if (appearance !== 'system') return appearance;
  return PhoneAppearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

/** Keeps the choice; it counts from the next start. Throws when the phone cannot keep it. */
export function keepAppearance(appearance: Appearance): void {
  const kept = file();
  kept.create({ overwrite: true });
  kept.writeSync(appearance);
}
