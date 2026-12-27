import type { Metadata } from 'next';

import {
  AdminClassesScreen,
  createClass,
  getClassFormOptions,
  listClassesForAdmin,
  type AdminClassesState,
} from '@/features/classes';
import { shownCode } from '@/lib/errors';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.classes.title };

const actions = { create: createClass };

export default async function AdminClassesPage() {
  const state = await Promise.all([listClassesForAdmin(), getClassFormOptions()]).then(
    ([classes, options]): AdminClassesState => ({ kind: 'ready', classes, ...options }),
    (error): AdminClassesState => ({ kind: 'error', code: shownCode(error) }),
  );
  return <AdminClassesScreen state={state} actions={actions} />;
}
