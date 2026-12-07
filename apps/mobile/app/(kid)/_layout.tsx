import { Stack } from 'expo-router';
import { RoleGroupGuard } from '@/features/auth';
import { PushHost } from '@/features/inbox';

export default function KidLayout() {
  return (
    <RoleGroupGuard group="kid">
      <Stack screenOptions={{ headerShown: false }} />
      <PushHost role="kid" />
    </RoleGroupGuard>
  );
}
