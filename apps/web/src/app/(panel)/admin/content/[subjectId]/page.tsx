import type { Metadata } from 'next';
import { z } from 'zod';

import {
  ContentNotFound,
  SubjectScreen,
  createContent,
  getSubjectTree,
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

export default async function SubjectPage({ params }: PageProps<'/admin/content/[subjectId]'>) {
  const { subjectId } = await params;
  const id = z.uuid().safeParse(subjectId);
  const subject = id.success ? await getSubjectTree(id.data) : null;
  if (!subject) return <ContentNotFound />;
  return <SubjectScreen subject={subject} actions={actions} />;
}
