import type { Metadata } from 'next';
import { z } from 'zod';

import {
  ContentNotFound,
  SubjectScreen,
  createContent,
  getLessonAccess,
  getSubjectTree,
  knownBook,
  removeContent,
  renameContent,
  reorderContent,
  setLessonsFree,
  setPublished,
} from '@/features/content';
import { QUESTION_ROUTES } from '@/features/questions';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.content.title };

const actions = {
  create: createContent,
  rename: renameContent,
  setPublished,
  reorder: reorderContent,
  remove: removeContent,
};

export default async function SubjectPage({
  params,
  searchParams,
}: PageProps<'/admin/content/[subjectId]'>) {
  const [{ subjectId }, query] = await Promise.all([params, searchParams]);
  const id = z.uuid().safeParse(subjectId);
  const [tree, { openToAll, canChange }] = await Promise.all([
    id.success ? getSubjectTree(id.data) : null,
    getLessonAccess(),
  ]);
  if (!tree) return <ContentNotFound />;
  // A section's unit test opens in the questions feature's builder (composed here, adr 0053).
  const subject = {
    ...tree,
    sections: tree.sections.map((s) =>
      s.unitTest
        ? { ...s, unitTest: { ...s.unitTest, href: QUESTION_ROUTES.assessment(s.unitTest.id) } }
        : s,
    ),
  };
  return (
    <SubjectScreen
      subject={subject}
      book={knownBook(tree, query.book)}
      actions={actions}
      access={{ openToAll, setFree: canChange ? setLessonsFree : null }}
    />
  );
}
