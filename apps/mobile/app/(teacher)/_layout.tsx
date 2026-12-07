import { Stack } from 'expo-router';
import { RoleGroupGuard } from '@/features/auth';
import { PushHost } from '@/features/inbox';

export default function TeacherLayout() {
  return (
    <RoleGroupGuard group="teacher">
      <Stack screenOptions={{ headerShown: false }} />
      <PushHost role="teacher" />
    </RoleGroupGuard>
  );
}
