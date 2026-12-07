// The development gallery: every kit component and every screen state, with mock data.
// A feature adds its screens by exporting a `<feature>Gallery` list and adding it here.
import { assessmentsGallery } from '@/features/assessments';
import { authGallery } from '@/features/auth';
import { homeGallery } from '@/features/home';
import { kitGallery, type GalleryEntry } from '@/ui';

export const gallery: GalleryEntry[] = [
  ...kitGallery,
  ...authGallery,
  ...homeGallery,
  ...assessmentsGallery,
];

export function galleryEntry(id: string): GalleryEntry | undefined {
  return gallery.find((entry) => entry.id === id);
}
