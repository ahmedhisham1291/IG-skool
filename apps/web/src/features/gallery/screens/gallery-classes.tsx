import { AttachmentsScreen } from '@/features/attachments';
import {
  AdminClassScreen,
  AdminClassesScreen,
  AttemptReviewScreen,
  ClassNotFound,
  ClassScreen,
  ClassSkeleton,
  KidScreen,
  TeacherClassesScreen,
} from '@/features/classes';
import { PanelShell, allNavItems, navFor } from '@/features/panel';
import { strings } from '@/strings';
import {
  mockClassChange,
  mockClassCreate,
  mockFindKids,
  mockRequestUpload,
} from '../api/mock-class-actions';
import { mockSignOut } from '../api/mock-actions';
import {
  mockAdminClass,
  mockAttachmentsPage,
  mockAttemptReview,
  mockClassList,
  mockClassProgress,
  mockEmptyClassProgress,
  mockKidDetail,
  mockKidMatches,
  mockSubjectOptions,
  mockTeacherClasses,
  mockTeacherOptions,
} from '../model/mock-classes';
import { mockUsers } from '../model/mock-data';

export type ClassesGalleryId =
  | 'classes-admin'
  | 'class-admin'
  | 'classes-teacher'
  | 'classes-teacher-empty'
  | 'class-progress'
  | 'class-progress-empty'
  | 'class-loading'
  | 'class-not-found'
  | 'kid-detail'
  | 'attempt-review'
  | 'attachments'
  | 'attachments-empty'
  | 'attachment-add';

const attachmentActions = {
  requestUpload: mockRequestUpload,
  addFile: mockClassChange,
  addLink: mockClassChange,
  remove: mockClassChange,
};

const adminActions = {
  create: mockClassCreate,
  update: mockClassChange,
  remove: mockClassChange,
  findKids: mockFindKids,
  addMember: mockClassChange,
  removeMember: mockClassChange,
};

function Body({ id }: { id: ClassesGalleryId }) {
  switch (id) {
    case 'classes-admin':
      return (
        <AdminClassesScreen
          state={{
            kind: 'ready',
            classes: mockClassList,
            subjects: mockSubjectOptions,
            teachers: mockTeacherOptions,
          }}
          actions={adminActions}
        />
      );
    case 'class-admin':
      return (
        <AdminClassScreen
          detail={mockAdminClass}
          teachers={mockTeacherOptions}
          actions={adminActions}
          initialSearch={{ query: 'rania.samir@family.example', matches: mockKidMatches }}
        />
      );
    case 'classes-teacher':
      return <TeacherClassesScreen state={{ kind: 'ready', classes: mockTeacherClasses }} />;
    case 'classes-teacher-empty':
      return <TeacherClassesScreen state={{ kind: 'ready', classes: [] }} />;
    case 'class-progress':
      return <ClassScreen progress={mockClassProgress} attachmentsOn />;
    case 'class-progress-empty':
      return <ClassScreen progress={mockEmptyClassProgress} attachmentsOn />;
    case 'class-loading':
      return <ClassSkeleton />;
    case 'class-not-found':
      return <ClassNotFound what="class" backHref="/teacher/classes" />;
    case 'kid-detail':
      return <KidScreen detail={mockKidDetail} />;
    case 'attempt-review':
      return (
        <AttemptReviewScreen
          data={{ info: mockKidDetail.info, kid: mockKidDetail.kid, review: mockAttemptReview }}
        />
      );
    case 'attachments':
    case 'attachments-empty':
      return (
        <AttachmentsScreen
          page={id === 'attachments' ? mockAttachmentsPage : { ...mockAttachmentsPage, items: [] }}
          classHref="/teacher/classes"
          actions={attachmentActions}
        />
      );
    case 'attachment-add':
      return (
        <AttachmentsScreen
          page={mockAttachmentsPage}
          classHref="/teacher/classes"
          actions={attachmentActions}
          initialDialog={{
            kind: 'link',
            target: mockAttachmentsPage.kids[1]?.id ?? 'class',
            url: 'http://example.org/quadratics',
            note: 'Watch this before the exam.',
            errors: { url: strings.attachments.form.urlInvalid },
          }}
        />
      );
  }
}

const ADMIN_IDS: ReadonlySet<ClassesGalleryId> = new Set(['classes-admin', 'class-admin']);

/** The class pages inside the panel shell, with mock data and mock actions. */
function GalleryClasses({ id }: { id: ClassesGalleryId }) {
  const admin = ADMIN_IDS.has(id);
  const area = admin ? '/admin/' : '/teacher/';
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith(area));
  return (
    <PanelShell
      items={items}
      user={admin ? mockUsers.admin : mockUsers.teacher}
      signOut={mockSignOut}
      activeHref={admin ? '/admin/classes' : '/teacher/classes'}
    >
      <Body id={id} />
    </PanelShell>
  );
}

export { GalleryClasses };
