// The development gallery of the web panel: every screen state with mock data (docs/DESIGN.md,
// "Gallery and screenshots"). As on the phone, each feature owns its gallery entries, mocks and
// mock actions; a feature adds its screens by exporting a `<feature>Gallery` list and adding it
// here (W37). Served only when WEB_GALLERY=on.
import { attachmentsGallery } from '@/features/attachments';
import { authGallery } from '@/features/auth';
import { billingGallery } from '@/features/billing';
import { classesGallery } from '@/features/classes';
import { contentGallery } from '@/features/content';
import { frontGallery } from '@/features/front';
import { panelGallery } from '@/features/panel';
import { parentGallery } from '@/features/parent';
import { peopleGallery } from '@/features/people';
import { questionsGallery } from '@/features/questions';
import { reportsGallery } from '@/features/reports';
import { settingsGallery } from '@/features/settings';
import { videoGallery } from '@/features/video';
import type { GalleryEntry } from '@/ui/gallery/entry';

export const gallery: readonly GalleryEntry[] = [
  ...frontGallery,
  ...authGallery,
  ...parentGallery,
  ...billingGallery,
  ...panelGallery,
  ...contentGallery,
  ...questionsGallery,
  ...classesGallery,
  ...attachmentsGallery,
  ...peopleGallery,
  ...reportsGallery,
  ...settingsGallery,
  ...videoGallery,
];

export function galleryEntryById(id: string): GalleryEntry | undefined {
  return gallery.find((entry) => entry.id === id);
}
