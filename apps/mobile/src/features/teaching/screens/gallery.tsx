// Teacher mode in the development gallery, with mock data only.
import { AccountView } from '@/features/home';
import { learnSamples } from '@/features/learn';
import type { ViewState } from '@/lib/viewState';
import { strings } from '@/strings';
import { Slot, type GalleryEntry } from '@/ui';
import type { ClassDetail } from '../model/classes';
import type { ClassTab, KidTab } from '../model/kid';
import { sampleAttempts, sampleClassDetail, sampleClassList, sampleId } from '../model/samples';
import { ClassView } from './ClassScreen';
import { ClassesView } from './ClassesScreen';
import { KidView } from './KidScreen';
import { TeachersOffNotice } from './TeachersOff';

const noop = () => undefined;
const g = 'Teacher';
const title = strings.home.greeting('Sara', 10);
const offline = { status: 'error', message: '', offline: true, retrying: false } as const;

function classView(state: ViewState<ClassDetail | null>, tab: ClassTab = 'kids') {
  return (
    <ClassView
      state={state}
      tab={tab}
      onTab={noop}
      onBack={noop}
      onRetry={noop}
      onOpenKid={noop}
      files={<Slot name="classFiles" classId={sampleId(300)} sample="ready" />}
      onAddFile={noop}
    />
  );
}

function kidView(tab: KidTab, loading = false) {
  return (
    <KidView
      profile={
        loading
          ? { status: 'loading' }
          : {
              status: 'ready',
              data: { id: sampleId(900), username: 'omar.k', display_name: 'Omar' },
            }
      }
      outline={
        loading ? { status: 'loading' } : { status: 'ready', data: learnSamples.sampleOutline() }
      }
      history={{ status: 'ready', data: sampleAttempts }}
      hasMore={false}
      loadingMore={false}
      onMore={noop}
      tab={tab}
      onTab={noop}
      onOpenAttempt={noop}
      onBack={noop}
      onRetry={noop}
      files={<Slot name="kidFiles" kidId={sampleId(900)} canAdd sample="ready" />}
      onAddFile={noop}
    />
  );
}

export const teachingGallery: GalleryEntry[] = [
  {
    id: 'teacher-classes',
    title: 'Classes',
    group: g,
    render: () => (
      <ClassesView
        title={title}
        state={{ status: 'ready', data: sampleClassList() }}
        onRetry={noop}
        onOpen={noop}
      />
    ),
  },
  {
    id: 'teacher-classes-empty',
    title: 'Classes, none yet',
    group: g,
    render: () => (
      <ClassesView
        title={title}
        state={{
          status: 'ready',
          data: { classes: [], summary: { kids: 0, donePct: null, gradePct: null, active: 0 } },
        }}
        onRetry={noop}
        onOpen={noop}
      />
    ),
  },
  {
    id: 'teacher-classes-loading',
    title: 'Classes, loading',
    group: g,
    render: () => (
      <ClassesView title={title} state={{ status: 'loading' }} onRetry={noop} onOpen={noop} />
    ),
  },
  {
    id: 'teacher-classes-offline',
    title: 'Classes, offline',
    group: g,
    render: () => <ClassesView title={title} state={offline} onRetry={noop} onOpen={noop} />,
  },
  {
    id: 'teacher-class',
    title: 'Class, kids',
    group: g,
    render: () => classView({ status: 'ready', data: sampleClassDetail() }),
  },
  {
    id: 'teacher-class-lessons',
    title: 'Class, lessons',
    group: g,
    render: () => classView({ status: 'ready', data: sampleClassDetail() }, 'lessons'),
  },
  {
    id: 'teacher-class-files',
    title: 'Class, files',
    group: g,
    render: () => classView({ status: 'ready', data: sampleClassDetail() }, 'files'),
  },
  {
    id: 'teacher-class-loading',
    title: 'Class, loading',
    group: g,
    render: () => classView({ status: 'loading' }),
  },
  {
    id: 'teacher-class-missing',
    title: 'Class, not found',
    group: g,
    render: () => classView({ status: 'ready', data: null }),
  },
  { id: 'teacher-kid', title: 'Kid, lessons', group: g, render: () => kidView('lessons') },
  {
    id: 'teacher-kid-attempts',
    title: 'Kid, attempts',
    group: g,
    render: () => kidView('attempts'),
  },
  { id: 'teacher-kid-files', title: 'Kid, files', group: g, render: () => kidView('files') },
  {
    id: 'teacher-kid-loading',
    title: 'Kid, loading',
    group: g,
    render: () => kidView('lessons', true),
  },
  {
    id: 'teachers-off',
    title: 'Teachers switched off',
    group: g,
    render: () => (
      <AccountView title={strings.home.account} name="Karim" onSignOut={noop} signingOut={false}>
        <TeachersOffNotice />
      </AccountView>
    ),
  },
];
