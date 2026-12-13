// The web gallery's registry entries (docs/DESIGN.md, "Gallery and screenshots"). As on the
// phone, each feature owns its gallery: its screens/gallery.tsx exports a list of entries with
// mock data and mock actions, and src/gallery.ts only lists them (W37).
import type { ReactNode } from 'react';

import { strings } from '@/strings';

/** The id names the route (/gallery/<id>) and the screenshot; its title is in strings.ts. */
export type GalleryScreenId = keyof typeof strings.gallery.screens;

export interface GalleryEntry {
  id: GalleryScreenId;
  title: string;
  render: () => ReactNode;
}

export function galleryEntry(id: GalleryScreenId, render: () => ReactNode): GalleryEntry {
  return { id, title: strings.gallery.screens[id], render };
}
