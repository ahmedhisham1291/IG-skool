import { notFound } from 'next/navigation';

import { GalleryScreen, isGalleryScreen } from '@/features/gallery';

export default async function GalleryScreenPage({ params }: PageProps<'/gallery/[screen]'>) {
  const { screen } = await params;
  if (!isGalleryScreen(screen)) notFound();
  return <GalleryScreen id={screen} />;
}
