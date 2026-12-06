import type { Metadata } from 'next';

import { GalleryIndex } from '@/features/gallery';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.gallery.title };

export default function GalleryPage() {
  return <GalleryIndex />;
}
