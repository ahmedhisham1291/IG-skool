// The parent area in the gallery, with an invented family.
import { displayCode } from '@ig-skool/shared';
import type { ReactNode } from 'react';

import { mockDone, mockSignOut } from '@/features/panel';
import { ROUTES } from '@/lib/access/routes';
import { galleryEntry, type GalleryEntry, type GalleryScreenId } from '@/ui/gallery/entry';
import { ParentShell } from '../components/parent-shell';
import {
  mockAttemptsDetail,
  mockConsentText,
  mockFamily,
  mockLessonsDetail,
  mockNewChild,
} from '../model/gallery-mocks';
import { ChildNotFound, ChildScreen } from './child-screen';
import { FamilyScreen } from './family-screen';
import { ParentSkeleton } from './parent-skeleton';
import { ParentSettingsScreen } from './settings-screen';
import { SettingsSkeleton } from './settings-skeleton';

function Framed({ at, children }: { at?: string; children: ReactNode }) {
  return (
    <ParentShell user="Nadia Kamal" signOut={mockSignOut} activeHref={at}>
      {children}
    </ParentShell>
  );
}

const framed = (id: GalleryScreenId, page: ReactNode) =>
  galleryEntry(id, () => <Framed>{page}</Framed>);

const settings = (id: GalleryScreenId, page: ReactNode) =>
  galleryEntry(id, () => <Framed at={ROUTES.parentSettings}>{page}</Framed>);

const addChild = { action: mockDone, consent: mockConsentText };

export const parentGallery: GalleryEntry[] = [
  framed('parent-home', <FamilyScreen kids={mockFamily} addChild={addChild} />),
  framed('parent-empty', <FamilyScreen kids={[]} addChild={addChild} />),
  framed(
    'parent-add-child',
    <FamilyScreen kids={[]} addChild={{ ...addChild, initial: { values: mockNewChild } }} />,
  ),
  framed(
    'parent-add-child-refused',
    <FamilyScreen
      kids={mockFamily}
      addChild={{
        ...addChild,
        initial: { values: mockNewChild, failure: { ok: false, code: 'username_taken' } },
      }}
    />,
  ),
  framed('parent-loading', <ParentSkeleton />),
  framed('parent-child', <ChildScreen detail={mockLessonsDetail} />),
  framed('parent-attempts', <ChildScreen detail={mockAttemptsDetail} />),
  framed('parent-not-found', <ChildNotFound />),
  settings(
    'parent-settings',
    <ParentSettingsScreen state={{ kind: 'ready', weeklyEmail: true }} setWeeklyEmail={mockDone} />,
  ),
  settings(
    'parent-settings-off',
    <ParentSettingsScreen state={{ kind: 'off' }} setWeeklyEmail={mockDone} />,
  ),
  settings('parent-settings-loading', <SettingsSkeleton />),
  settings(
    'parent-settings-error',
    <ParentSettingsScreen
      state={{ kind: 'error', code: displayCode('unavailable', 'BCDFGH') }}
      setWeeklyEmail={mockDone}
    />,
  ),
];
