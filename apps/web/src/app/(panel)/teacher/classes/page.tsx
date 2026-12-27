import type { Metadata } from 'next';

import {
  TeacherClassesScreen,
  listTeacherClasses,
  type TeacherClassesState,
} from '@/features/classes';
import { shownCode } from '@/lib/errors';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.classes.title };

export default async function ClassesPage() {
  const state = await listTeacherClasses().then(
    (classes): TeacherClassesState => ({ kind: 'ready', classes }),
    (error): TeacherClassesState => ({ kind: 'error', code: shownCode(error) }),
  );
  return <TeacherClassesScreen state={state} />;
}
