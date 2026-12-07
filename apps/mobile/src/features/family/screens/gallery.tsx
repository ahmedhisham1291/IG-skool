// Screen states of the parent's area for the development gallery, with mock data only.
import { MAX_KIDS_PER_FAMILY } from '@ig-skool/shared';
import { AttachmentsView, attachmentSamples } from '@/features/attachments';
import { strings } from '@/strings';
import type { GalleryEntry } from '@/ui';
import { ConsentStep } from '../components/ConsentStep';
import { KidDetailsStep } from '../components/KidDetailsStep';
import type { KidTabState } from '../components/KidTabBody';
import {
  SAMPLE_CODE,
  SAMPLE_NOW,
  sampleAttempts,
  sampleKids,
  sampleLessons,
  sampleNewKid,
  sampleSections,
} from '../model/samples';
import { DeviceCodeView } from './DeviceCodeScreen';
import { EditKidView } from './EditKidScreen';
import { FamilyHomeView } from './FamilyHomeScreen';
import { KidPasswordView } from './KidPasswordScreen';
import { KidView, type KidViewProps } from './KidScreen';
import { KidsListView } from './KidsListScreen';
import { SectionView } from './SectionScreen';

const noop = () => undefined;
const g = 'Parent';
const laila = sampleKids[0] ?? sampleNewKid;
const greeting = strings.home.greeting('Mona', 19);
const offline = {
  status: 'error',
  message: strings.errors.network,
  offline: true,
  retrying: false,
} as const;

const home = {
  title: greeting,
  now: SAMPLE_NOW,
  onRetry: noop,
  onOpenKid: noop,
  onAdd: noop,
  onManage: noop,
};

const list = { onRetry: noop, onOpenKid: noop, onAdd: noop, onBack: noop };

const progressBody: KidTabState = {
  tab: 'progress',
  state: { status: 'ready', data: sampleSections },
  onRetry: noop,
  onOpen: noop,
};
const attemptsBody: KidTabState = {
  tab: 'attempts',
  state: { status: 'ready', data: sampleAttempts },
  onRetry: noop,
  onOpen: noop,
  hasMore: true,
  loadingMore: false,
  onMore: noop,
};

function kidPage(overrides: Partial<KidViewProps>) {
  return (
    <KidView
      kid={laila}
      now={SAMPLE_NOW}
      tab="progress"
      onTab={noop}
      body={progressBody}
      onDeviceCode={noop}
      onEdit={noop}
      onPassword={noop}
      onRemove={noop}
      removing={false}
      removeError={null}
      onBack={noop}
      {...overrides}
    />
  );
}

const issuedAt = SAMPLE_NOW.getTime();
const code = (msLeft: number) => ({
  code: SAMPLE_CODE,
  expiresAt: new Date(issuedAt + msLeft).toISOString(),
  issuedAt: issuedAt + msLeft - 600_000,
});
const device = {
  name: 'Laila',
  now: issuedAt,
  loading: false,
  error: null,
  onRequest: noop,
  onBack: noop,
};

const manyKids = Array.from({ length: MAX_KIDS_PER_FAMILY }, (_, i) => ({
  ...sampleNewKid,
  kid_id: `00000000-0000-4000-8000-0000000005${String(i).padStart(2, '0')}`,
  username: `child.${i + 1}`,
  display_name: ['Laila', 'Omar', 'Nour', 'Yusuf', 'Salma', 'Adam', 'Mariam', 'Ali'][i] ?? null,
}));

export const familyGallery: GalleryEntry[] = [
  {
    id: 'parent-home',
    title: 'Family home',
    group: g,
    render: () => <FamilyHomeView {...home} state={{ status: 'ready', data: sampleKids }} />,
  },
  {
    id: 'parent-home-empty',
    title: 'Family home, no children',
    group: g,
    render: () => <FamilyHomeView {...home} state={{ status: 'ready', data: [] }} />,
  },
  {
    id: 'parent-home-loading',
    title: 'Family home, loading',
    group: g,
    render: () => <FamilyHomeView {...home} state={{ status: 'loading' }} />,
  },
  {
    id: 'parent-home-offline',
    title: 'Family home, offline',
    group: g,
    render: () => <FamilyHomeView {...home} state={offline} />,
  },
  {
    id: 'kids-list',
    title: 'Children',
    group: g,
    render: () => <KidsListView {...list} state={{ status: 'ready', data: sampleKids }} />,
  },
  {
    id: 'kids-list-full',
    title: 'Children, family full',
    group: g,
    render: () => <KidsListView {...list} state={{ status: 'ready', data: manyKids }} />,
  },
  {
    id: 'add-kid-consent',
    title: 'Add a child, consent',
    group: g,
    render: () => <ConsentStep accepted onToggle={noop} onContinue={noop} onBack={noop} />,
  },
  {
    id: 'add-kid-details',
    title: 'Add a child, details',
    group: g,
    render: () => (
      <KidDetailsStep
        onSubmit={noop}
        submitting={false}
        error={null}
        fieldError={{ field: 'username', message: strings.errors.username_taken }}
        onBack={noop}
        initial={{ firstName: 'Nour', username: 'nour', password: 'a sunny walk by the nile' }}
      />
    ),
  },
  {
    id: 'add-kid-errors',
    title: 'Add a child, errors',
    group: g,
    render: () => (
      <KidDetailsStep
        onSubmit={noop}
        submitting={false}
        error={null}
        fieldError={null}
        onBack={noop}
        initial={{ firstName: 'Nour', username: 'N', password: 'nour12' }}
        validateOnMount
      />
    ),
  },
  { id: 'kid-page', title: 'Child, progress', group: g, render: () => kidPage({}) },
  {
    id: 'kid-page-attempts',
    title: 'Child, exams and quizzes',
    group: g,
    render: () => kidPage({ tab: 'attempts', body: attemptsBody }),
  },
  {
    id: 'kid-page-files',
    title: 'Child, files',
    group: g,
    render: () =>
      kidPage({
        tab: 'files',
        files: (
          <AttachmentsView
            state={{ status: 'ready', data: attachmentSamples.sampleAttachments }}
            showLesson
            openingId={null}
            onOpen={noop}
            onRetry={noop}
            empty={strings.attachments.empty.kid}
          />
        ),
      }),
  },
  {
    id: 'kid-page-new',
    title: 'Child, nothing yet',
    group: g,
    render: () =>
      kidPage({
        kid: sampleNewKid,
        tab: 'attempts',
        body: { ...attemptsBody, state: { status: 'ready', data: [] }, hasMore: false },
      }),
  },
  {
    id: 'kid-remove',
    title: 'Child, remove',
    group: g,
    render: () => kidPage({ confirmOpen: true }),
  },
  {
    id: 'kid-section',
    title: 'Child, a section',
    group: g,
    render: () => (
      <SectionView
        title="Number"
        subtitle="Laila"
        state={{ status: 'ready', data: sampleLessons }}
        onRetry={noop}
        onBack={noop}
      />
    ),
  },
  {
    id: 'kid-edit',
    title: 'Child, edit name',
    group: g,
    render: () => (
      <EditKidView
        firstName="Laila"
        onSubmit={noop}
        submitting={false}
        error={null}
        onBack={noop}
      />
    ),
  },
  {
    id: 'kid-password',
    title: 'Child, new password',
    group: g,
    render: () => (
      <KidPasswordView
        name="Laila"
        username="laila.h"
        onSubmit={noop}
        submitting={false}
        error={null}
        onBack={noop}
        initial="a sunny walk by the nile"
      />
    ),
  },
  {
    id: 'device-code-idle',
    title: 'Code for a new device, start',
    group: g,
    render: () => <DeviceCodeView {...device} issued={null} />,
  },
  {
    id: 'device-code',
    title: 'Code for a new device',
    group: g,
    render: () => <DeviceCodeView {...device} issued={code(582_000)} />,
  },
  {
    id: 'device-code-last-minute',
    title: 'Code for a new device, last minute',
    group: g,
    render: () => <DeviceCodeView {...device} issued={code(42_000)} />,
  },
  {
    id: 'device-code-expired',
    title: 'Code for a new device, expired',
    group: g,
    render: () => <DeviceCodeView {...device} issued={code(-1_000)} />,
  },
];
