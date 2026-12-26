// The parent area in the gallery, with an invented family.
import type { ReactNode } from 'react';

import { mockSignOut } from '@/features/panel';
import { galleryEntry, type GalleryEntry, type GalleryScreenId } from '@/ui/gallery/entry';
import { ParentShell } from '../components/parent-shell';
import { mockAttemptsDetail, mockFamily, mockLessonsDetail } from '../model/gallery-mocks';
import { ChildNotFound, ChildScreen } from './child-screen';
import { FamilyScreen } from './family-screen';
import { ParentSkeleton } from './parent-skeleton';

function Framed({ children }: { children: ReactNode }) {
  return (
    <ParentShell user="Nadia Kamal" signOut={mockSignOut}>
      {children}
    </ParentShell>
  );
}

const framed = (id: GalleryScreenId, page: ReactNode) =>
  galleryEntry(id, () => <Framed>{page}</Framed>);

export const parentGallery: GalleryEntry[] = [
  framed('parent-home', <FamilyScreen kids={mockFamily} />),
  framed('parent-empty', <FamilyScreen kids={[]} />),
  framed('parent-loading', <ParentSkeleton />),
  framed('parent-child', <ChildScreen detail={mockLessonsDetail} />),
  framed('parent-attempts', <ChildScreen detail={mockAttemptsDetail} />),
  framed('parent-not-found', <ChildNotFound />),
];
