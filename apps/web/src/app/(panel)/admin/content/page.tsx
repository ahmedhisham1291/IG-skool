import type { Metadata } from 'next';

import {
  SubjectsScreen,
  createContent,
  listSubjects,
  removeContent,
  renameContent,
  reorderContent,
  setPublished,
} from '@/features/content';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.content.title };

const actions = {
  create: createContent,
  rename: renameContent,
  setPublished,
  reorder: reorderContent,
  remove: removeContent,
};

export default async function ContentPage() {
  const subjects = await listSubjects();
  return <SubjectsScreen subjects={subjects} actions={actions} />;
}
