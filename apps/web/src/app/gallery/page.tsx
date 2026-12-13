import type { Metadata } from 'next';

import { gallery } from '@/gallery';
import { strings } from '@/strings';
import { GalleryIndex } from '@/ui/gallery/gallery-index';

export const metadata: Metadata = { title: strings.gallery.title };

export default function GalleryPage() {
  return <GalleryIndex entries={gallery} />;
}
