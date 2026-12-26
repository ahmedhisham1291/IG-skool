// Attachments in the gallery: a class's files for its teacher and the admin's list.
import type * as React from 'react';

import { parseAdminFilters } from '../model/admin';
import { AdminAttachmentsScreen } from './admin-attachments-screen';
import { AttachmentsScreen } from './attachments-screen';
import { lessonFilesGallery } from './lesson-gallery';
import { mockAttachmentChange, mockRequestUpload } from '../api/mock-actions';
import { mockAdminAttachments, mockAttachmentsPage } from '../model/gallery-mocks';
import {
  PanelShell,
  TEACHERS_ON,
  allNavItems,
  mockDone,
  mockSignOut,
  mockUsers,
  navFor,
} from '@/features/panel';
import { strings } from '@/strings';
import { galleryEntry, type GalleryEntry } from '@/ui/gallery/entry';

const attachmentActions = {
  requestUpload: mockRequestUpload,
  addFile: mockAttachmentChange,
  addLink: mockAttachmentChange,
  remove: mockAttachmentChange,
};

function Teacher({ children }: { children: React.ReactNode }) {
  const items = navFor(
    allNavItems(strings.panel.nav),
    (href) => href.startsWith('/teacher/'),
    TEACHERS_ON,
  );
  return (
    <PanelShell
      items={items}
      user={mockUsers.teacher}
      signOut={mockSignOut}
      activeHref="/teacher/classes"
    >
      {children}
    </PanelShell>
  );
}

function Frame({ children, active }: { children: React.ReactNode; active: string }) {
  const items = navFor(allNavItems(strings.panel.nav), (href) => href.startsWith('/admin/'));
  return (
    <PanelShell items={items} user={mockUsers.admin} signOut={mockSignOut} activeHref={active}>
      {children}
    </PanelShell>
  );
}

const emptyFilters = parseAdminFilters({ kid: mockAdminAttachments.kids[0]?.id });

export const attachmentsGallery: GalleryEntry[] = [
  galleryEntry('attachments', () => (
    <Teacher>
      <AttachmentsScreen
        page={mockAttachmentsPage}
        classHref="/teacher/classes"
        actions={attachmentActions}
      />
    </Teacher>
  )),
  galleryEntry('attachments-empty', () => (
    <Teacher>
      <AttachmentsScreen
        page={{ ...mockAttachmentsPage, items: [] }}
        classHref="/teacher/classes"
        actions={attachmentActions}
      />
    </Teacher>
  )),
  galleryEntry('attachment-add', () => (
    <Teacher>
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
    </Teacher>
  )),
  galleryEntry('attachments-admin', () => (
    <Frame active="/admin/attachments">
      <AdminAttachmentsScreen
        state={{ kind: 'ready', page: mockAdminAttachments }}
        remove={mockDone}
      />
    </Frame>
  )),
  galleryEntry('attachments-admin-empty', () => (
    <Frame active="/admin/attachments">
      <AdminAttachmentsScreen
        state={{
          kind: 'ready',
          page: { ...mockAdminAttachments, filters: emptyFilters, rows: [] },
        }}
        remove={mockDone}
      />
    </Frame>
  )),
  ...lessonFilesGallery,
];
