import type { Metadata } from 'next';

import {
  TeacherClassesScreen,
  listTeacherClasses,
  type TeacherClassesState,
} from '@/features/classes';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.classes.title };

export default async function ClassesPage() {
  const state = await listTeacherClasses().then(
    (classes): TeacherClassesState => ({ kind: 'ready', classes }),
    (): TeacherClassesState => ({ kind: 'error' }),
  );
  return <TeacherClassesScreen state={state} />;
}
