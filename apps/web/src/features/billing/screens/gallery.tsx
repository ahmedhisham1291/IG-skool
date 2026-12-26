// The Plan page in the gallery.
import { mockSignOut } from '@/features/panel';
import { ParentShell } from '@/features/parent';
import { ROUTES } from '@/lib/access/routes';
import { galleryEntry, type GalleryEntry, type GalleryScreenId } from '@/ui/gallery/entry';
import { PlanScreen } from './plan-screen';

const entry = (id: GalleryScreenId, free: boolean) =>
  galleryEntry(id, () => (
    <ParentShell user="Nadia Kamal" signOut={mockSignOut} activeHref={ROUTES.plan}>
      <PlanScreen free={free} />
    </ParentShell>
  ));

export const billingGallery: GalleryEntry[] = [
  entry('plan-free', true),
  entry('plan-closed', false),
];
