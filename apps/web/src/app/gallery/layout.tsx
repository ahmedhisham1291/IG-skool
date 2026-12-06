import { notFound } from 'next/navigation';

import { env } from '@/lib/env';

// Development only: WEB_GALLERY=on. In production the gallery does not exist.
export default function GalleryLayout({ children }: LayoutProps<'/gallery'>) {
  if (!env.gallery) notFound();
  return children;
}
