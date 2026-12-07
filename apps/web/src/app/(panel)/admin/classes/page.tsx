import type { Metadata } from 'next';

import {
  AdminClassesScreen,
  createClass,
  getClassFormOptions,
  listClassesForAdmin,
  type AdminClassesState,
} from '@/features/classes';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.classes.title };

const actions = { create: createClass };

export default async function AdminClassesPage() {
  const state = await Promise.all([listClassesForAdmin(), getClassFormOptions()]).then(
    ([classes, options]): AdminClassesState => ({ kind: 'ready', classes, ...options }),
    (): AdminClassesState => ({ kind: 'error' }),
  );
  return <AdminClassesScreen state={state} actions={actions} />;
}
