import { notFound } from 'next/navigation';

import { galleryEntryById } from '@/gallery';

export default async function GalleryScreenPage({ params }: PageProps<'/gallery/[screen]'>) {
  const { screen } = await params;
  const entry = galleryEntryById(screen);
  if (!entry) notFound();
  return entry.render();
}
