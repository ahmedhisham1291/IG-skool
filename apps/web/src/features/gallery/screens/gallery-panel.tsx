import { TeacherClassesScreen } from '@/features/classes';
import { SubjectsScreen } from '@/features/content';
import { PanelShell, allNavItems, navFor } from '@/features/panel';
import { strings } from '@/strings';
import { Button } from '@/ui/button';
import { PageHeader } from '@/ui/page-header';
import { mockContentChange, mockContentCreate, mockSignOut } from '../api/mock-actions';
import { QuestionsError, QuestionsTable } from '../components/questions-table';
import { mockTeacherClasses } from '../model/mock-classes';
import { mockSubjects } from '../model/mock-content';
import { mockUsers } from '../model/mock-data';

const contentActions = {
  create: mockContentCreate,
  rename: mockContentChange,
  setPublished: mockContentChange,
  reorder: mockContentChange,
  remove: mockContentChange,
};

type PanelState = 'admin' | 'teacher' | 'table' | 'loading' | 'error';

const ADMIN_AREAS = ['/admin/'];
const TEACHER_AREAS = ['/teacher/'];

/** The panel shell with a mock user, showing one page state. */
function GalleryPanel({ state }: { state: PanelState }) {
  const teacher = state === 'teacher';
  const allowed = teacher ? TEACHER_AREAS : ADMIN_AREAS;
  const items = navFor(allNavItems(strings.panel.nav), (href) =>
    allowed.some((a) => href.startsWith(a)),
  );
  const d = strings.gallery.demo;
  const activeHref = teacher
    ? '/teacher/classes'
    : state === 'admin'
      ? '/admin/content'
      : '/admin/questions';

  return (
    <PanelShell
      items={items}
      user={teacher ? mockUsers.teacher : mockUsers.admin}
      signOut={mockSignOut}
      activeHref={activeHref}
    >
      {state === 'admin' ? (
        <SubjectsScreen subjects={mockSubjects} actions={contentActions} />
      ) : null}
      {state === 'teacher' ? (
        <TeacherClassesScreen state={{ kind: 'ready', classes: mockTeacherClasses }} />
      ) : null}
      {state === 'table' || state === 'loading' || state === 'error' ? (
        <PageHeader
          title={d.pageTitle}
          description={d.pageDescription}
          actions={<Button>{d.emptyAction}</Button>}
        />
      ) : null}
      {state === 'table' ? <QuestionsTable /> : null}
      {state === 'loading' ? <QuestionsTable loading /> : null}
      {state === 'error' ? <QuestionsError /> : null}
    </PanelShell>
  );
}

export { GalleryPanel };
