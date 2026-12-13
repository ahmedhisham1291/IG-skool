// Shared by the mock actions of every feature's gallery: they refuse to run unless the gallery
// is switched on (WEB_GALLERY=on), and wait a moment like a real call.
import 'server-only';
import { notFound } from 'next/navigation';

import { env } from './env';

export function guardGallery(): void {
  if (!env.gallery) notFound();
}

export function galleryPause(ms = 500): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
