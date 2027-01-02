// The development gallery: every kit component and every screen state, with mock data.
// A feature adds its screens by exporting a `<feature>Gallery` list and adding it here.
// The slots are filled here too, so host screens show their files tab with samples (ADR 0043).
import '@/slots';
import { appearanceGallery } from '@/features/appearance';
import { assessmentsGallery } from '@/features/assessments';
import { attachmentsGallery } from '@/features/attachments';
import { authGallery, securityGallery } from '@/features/auth';
import { familyGallery } from '@/features/family';
import { homeGallery } from '@/features/home';
import { inboxGallery } from '@/features/inbox';
import { labsGallery } from '@/features/labs';
import { learnGallery } from '@/features/learn';
import { practiceGallery } from '@/features/practice';
import { progressGallery } from '@/features/progress';
import { reminderGallery } from '@/features/reminder';
import { rewardsGallery } from '@/features/rewards';
import { settingsGallery } from '@/features/settings';
import { teachingGallery } from '@/features/teaching';
import { tourGallery } from '@/features/tour';
import { kitGallery, type GalleryEntry } from '@/ui';

export const gallery: GalleryEntry[] = [
  ...kitGallery,
  ...authGallery,
  ...homeGallery,
  ...assessmentsGallery,
  ...learnGallery,
  ...labsGallery,
  ...practiceGallery,
  ...rewardsGallery,
  ...progressGallery,
  ...familyGallery,
  ...reminderGallery,
  ...inboxGallery,
  ...appearanceGallery,
  ...settingsGallery,
  ...teachingGallery,
  ...attachmentsGallery,
  ...securityGallery,
  ...tourGallery,
];

export function galleryEntry(id: string): GalleryEntry | undefined {
  return gallery.find((entry) => entry.id === id);
}
