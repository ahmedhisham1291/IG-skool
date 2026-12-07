import { Stack } from 'expo-router';
import { RoleGroupGuard } from '@/features/auth';
import { PushHost } from '@/features/inbox';

export default function ParentLayout() {
  return (
    <RoleGroupGuard group="parent">
      <Stack screenOptions={{ headerShown: false }} />
      <PushHost role="parent" />
    </RoleGroupGuard>
  );
}
