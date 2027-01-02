// Screen states of the parent's area for the development gallery, with mock data only.
import { AppError, MAX_KIDS_PER_FAMILY } from '@ig-skool/shared';
import { strings } from '@/strings';
import { Screen, Slot, type GalleryEntry } from '@/ui';
import { ConsentStep } from '../components/ConsentStep';
import { KidDetailsStep } from '../components/KidDetailsStep';
import { KidConsent } from '../components/KidConsent';
import { KidCodeRowView } from '../components/KidCodeRow';
import { KidDevice, type KidDeviceState } from '../components/KidDevice';
import type { KidTabState } from '../components/KidTabBody';
import { addKidMessage } from '../model/errors';
import {
  SAMPLE_CODE,
  SAMPLE_NOW,
  sampleAttempts,
  sampleConsent,
  sampleKidConsent,
  sampleKids,
  sampleLessons,
  sampleNewKid,
  sampleSoonLessons,
  sampleSections,
  sampleThreeBookSections,
  storeKid,
  storeSections,
  sampleUnitTest,
} from '../model/samples';
import { mistakeChaptersSample } from '@/features/practice';
import { KidMistakesView } from './KidMistakesScreen';
import { WeakTopicsView } from '../components/WeakTopics';
import { DeviceCodeView } from './DeviceCodeScreen';
import { EditKidView, type EditKidViewProps } from './EditKidScreen';
import { FamilyHomeView } from './FamilyHomeScreen';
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

const consentStep = {
  accepted: false,
  onToggle: noop,
  onContinue: noop,
  onRetry: noop,
  onBack: noop,
};
const consentReady = { status: 'ready', data: sampleConsent } as const;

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

function deviceSection(state: KidDeviceState, confirmOpen = false) {
  return (
    <KidDevice
      name="Laila"
      state={state}
      onSignOut={noop}
      signingOut={false}
      error={null}
      confirmOpen={confirmOpen}
    />
  );
}

function editKid(schoolYear: EditKidViewProps['schoolYear']) {
  return (
    <EditKidView
      firstName="Laila"
      schoolYear={schoolYear}
      onRetry={noop}
      onSubmit={noop}
      submitting={false}
      error={null}
      onBack={noop}
    />
  );
}

function kidPage(overrides: Partial<KidViewProps>) {
  return (
    <KidView
      kid={laila}
      now={SAMPLE_NOW}
      tab="progress"
      onTab={noop}
      body={progressBody}
      timeSpent={{ status: 'ready', data: { video_s: 4_260, exam_s: 1_470, exams: 2 } }}
      consent={sampleKidConsent}
      onDeviceCode={noop}
      onEdit={noop}
      device={deviceSection({ status: 'ready', startedAt: '2026-12-06T14:05:00Z' })}
      onRemove={noop}
      removing={false}
      removeError={null}
      onBack={noop}
      {...overrides}
    />
  );
}

const code = (msLeft: number) => ({
  code: SAMPLE_CODE,
  lifetimeMs: 600_000,
  issuedAt: { mono: msLeft - 600_000, wall: msLeft - 600_000 },
  madeAt: 0,
});
const device = {
  name: 'Laila',
  now: { mono: 0, wall: 0 },
  loading: false,
  error: null,
  onRequest: noop,
  onShare: noop,
  onUseHere: noop,
  usingHere: false,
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
    id: 'parent-kid-weak',
    title: 'Child, needs practice',
    group: g,
    render: () =>
      kidPage({
        weak: (
          <WeakTopicsView
            name="Laila"
            topics={[
              { lessonId: 'l1', title: 'Dividing by decimals', mistakes: 4, sectionId: 's1' },
              { lessonId: 'l2', title: 'Area of a circle', mistakes: 1, sectionId: 's2' },
            ]}
            waiting={12}
            onOpen={noop}
            onAll={noop}
          />
        ),
      }),
  },
  {
    id: 'parent-kid-mistakes',
    title: 'Child, mistakes by chapter',
    group: g,
    render: () => (
      <KidMistakesView
        name="Laila"
        state={{ status: 'ready', data: mistakeChaptersSample }}
        onRetry={noop}
        onOpen={noop}
        onBack={noop}
      />
    ),
  },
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
    id: 'parent-home-full',
    title: 'Family home, family full',
    group: g,
    render: () => <FamilyHomeView {...home} state={{ status: 'ready', data: manyKids }} />,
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
    render: () => <ConsentStep {...consentStep} accepted state={consentReady} />,
  },
  {
    id: 'kid-consent-recorded',
    title: 'Child, consent recorded by IG-Skool',
    group: g,
    render: () => (
      <Screen title="Laila" onBack={noop}>
        <KidConsent consent={sampleKidConsent} open />
      </Screen>
    ),
  },
  {
    id: 'add-kid-consent-changed',
    title: 'Add a child, consent changed',
    group: g,
    render: () => <ConsentStep {...consentStep} changed state={consentReady} />,
  },
  {
    id: 'add-kid-consent-loading',
    title: 'Add a child, consent loading',
    group: g,
    render: () => <ConsentStep {...consentStep} state={{ status: 'loading' }} />,
  },
  {
    id: 'add-kid-consent-error',
    title: 'Add a child, consent did not load',
    group: g,
    render: () => (
      <ConsentStep
        {...consentStep}
        state={{ status: 'error', message: '', offline: false, retrying: false }}
      />
    ),
  },
  {
    id: 'add-kid-consent-offline',
    title: 'Add a child, consent offline',
    group: g,
    render: () => <ConsentStep {...consentStep} state={offline} />,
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
        initial={{ firstName: 'Nour', username: 'nour', schoolYear: 8 }}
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
        initial={{ firstName: 'Nour', username: 'N' }}
        validateOnMount
      />
    ),
  },
  {
    id: 'add-kid-full',
    title: 'Add a child, family full',
    group: g,
    render: () => (
      <KidDetailsStep
        onSubmit={noop}
        submitting={false}
        error={addKidMessage(new AppError('conflict'))}
        fieldError={null}
        onBack={noop}
        initial={{ firstName: 'Nour', username: 'nour', schoolYear: 8 }}
      />
    ),
  },
  {
    id: 'store-kid',
    title: "Store: a parent's view of a child",
    group: 'Store pictures',
    render: () =>
      kidPage({
        kid: storeKid,
        body: { ...progressBody, state: { status: 'ready', data: storeSections } },
        timeSpent: { status: 'ready', data: { video_s: 2_520, exam_s: 2_280, exams: 1 } },
        onReports: noop,
      }),
  },
  { id: 'kid-page', title: 'Child, progress', group: g, render: () => kidPage({}) },
  {
    id: 'kid-page-three-books',
    title: 'Child, progress: Level 7, 8 and 9 from two subjects, each once (docs/adr/0118)',
    group: g,
    render: () =>
      kidPage({
        body: { ...progressBody, state: { status: 'ready', data: sampleThreeBookSections } },
      }),
  },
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
        files: <Slot name="kidFiles" kidId={laila.kid_id} canAdd={false} sample="ready" />,
      }),
  },
  {
    id: 'kid-page-new',
    title: 'Child, nothing yet',
    group: g,
    render: () =>
      kidPage({
        kid: sampleNewKid,
        timeSpent: { status: 'ready', data: { video_s: 0, exam_s: 0, exams: 0 } },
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
    title: 'Child, a section with its unit test',
    group: g,
    render: () => (
      <SectionView
        title="Number"
        subtitle="Laila"
        state={{ status: 'ready', data: sampleLessons }}
        onRetry={noop}
        onBack={noop}
        unitTest={sampleUnitTest}
      />
    ),
  },
  {
    id: 'kid-section-coming-soon',
    title: 'Child, a chapter with lessons coming soon',
    group: g,
    render: () => (
      <SectionView
        title="Number"
        subtitle="Laila"
        state={{ status: 'ready', data: sampleSoonLessons }}
        onRetry={noop}
        onBack={noop}
        unitTest={sampleUnitTest}
      />
    ),
  },
  {
    id: 'kid-section-unit-test-locked',
    title: 'Child, a section whose unit test is locked until all lessons are done',
    group: g,
    render: () => (
      <SectionView
        title="Number"
        subtitle="Laila"
        state={{ status: 'ready', data: sampleLessons }}
        onRetry={noop}
        onBack={noop}
        unitTest={{
          ...sampleUnitTest,
          attempts_used: 0,
          best_pct: null,
          status: 'not_started',
          lessons_done: 2,
          locked: true,
        }}
      />
    ),
  },
  {
    id: 'kid-edit',
    title: 'Child, edit details',
    group: g,
    render: () => editKid({ status: 'ready', data: 7 }),
  },
  {
    id: 'kid-edit-loading',
    title: 'Child, edit details loading',
    group: g,
    render: () => editKid({ status: 'loading' }),
  },
  {
    id: 'kid-edit-error',
    title: 'Child, edit details failed',
    group: g,
    render: () => editKid(offline),
  },
  {
    id: 'kid-device-none',
    title: 'Child, no device signed in',
    group: g,
    render: () => kidPage({ device: deviceSection({ status: 'ready', startedAt: null }) }),
  },
  {
    id: 'kid-device-loading',
    title: 'Child, device loading',
    group: g,
    render: () => kidPage({ device: deviceSection({ status: 'loading' }) }),
  },
  {
    id: 'kid-device-error',
    title: 'Child, device not checked',
    group: g,
    render: () => kidPage({ device: deviceSection({ status: 'error', onRetry: noop }) }),
  },
  {
    id: 'kid-device-sign-out',
    title: 'Child, sign the device out',
    group: g,
    render: () =>
      kidPage({
        device: deviceSection({ status: 'ready', startedAt: '2026-12-06T14:05:00Z' }, true),
      }),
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
    id: 'device-code-use-here',
    title: 'Code for a new device, use on this phone',
    group: g,
    render: () => <DeviceCodeView {...device} issued={code(540_000)} confirmOpen />,
  },
  {
    id: 'device-code-error',
    title: 'Code for a new device, not made',
    group: g,
    render: () => <DeviceCodeView {...device} issued={null} error={strings.errors.rate_limited} />,
  },
  {
    id: 'device-code-last-minute',
    title: 'Code for a new device, last minute',
    group: g,
    render: () => <DeviceCodeView {...device} issued={code(42_000)} />,
  },
  {
    id: 'device-code-used',
    title: 'Code for a new device, the child is signed in',
    group: g,
    render: () => <DeviceCodeView {...device} issued={{ ...code(400_000), used: true }} />,
  },
  {
    id: 'parent-kid-code',
    title: 'Child, a code on show',
    group: g,
    render: () =>
      kidPage({
        code: (
          <KidCodeRowView
            name="Laila"
            code={{ issued: code(582_000), state: 'live', now: device.now }}
            onOpen={noop}
          />
        ),
      }),
  },
  {
    id: 'device-code-expired',
    title: 'Code for a new device, expired',
    group: g,
    render: () => <DeviceCodeView {...device} issued={code(-1_000)} />,
  },
];
