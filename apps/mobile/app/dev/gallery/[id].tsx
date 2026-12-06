import { Redirect, useLocalSearchParams } from 'expo-router';
import { galleryEntry } from '@/gallery';
import { env } from '@/lib/env';

/** Development only: one gallery entry, full screen, as the screenshots capture it. */
export default function GalleryPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = galleryEntry(String(id));
  if (!env.gallery || !entry) return <Redirect href="/dev/gallery" />;
  return <>{entry.render()}</>;
}
