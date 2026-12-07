import type { Metadata } from 'next';

import {
  AdminClassScreen,
  CLASS_ROUTES,
  ClassNotFound,
  addMember,
  deleteClass,
  findKids,
  getClassForAdmin,
  getClassFormOptions,
  removeMember,
  updateClass,
} from '@/features/classes';
import { strings } from '@/strings';

export const metadata: Metadata = { title: strings.classes.title };

const actions = { update: updateClass, remove: deleteClass, findKids, addMember, removeMember };

export default async function AdminClassPage({ params }: PageProps<'/admin/classes/[classId]'>) {
  const { classId } = await params;
  const [detail, options] = await Promise.all([getClassForAdmin(classId), getClassFormOptions()]);
  if (!detail) return <ClassNotFound what="class" backHref={CLASS_ROUTES.admin} />;
  return <AdminClassScreen detail={detail} teachers={options.teachers} actions={actions} />;
}
