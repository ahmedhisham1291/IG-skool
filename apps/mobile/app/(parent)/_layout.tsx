import { Stack } from 'expo-router';
import { RoleGroupGuard } from '@/features/auth';

export default function ParentLayout() {
  return (
    <RoleGroupGuard group="parent">
      <Stack screenOptions={{ headerShown: false }} />
    </RoleGroupGuard>
  );
}
