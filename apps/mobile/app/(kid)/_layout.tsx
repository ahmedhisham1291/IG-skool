import { Stack } from 'expo-router';
import { RoleGroupGuard } from '@/features/auth';

export default function KidLayout() {
  return (
    <RoleGroupGuard group="kid">
      <Stack screenOptions={{ headerShown: false }} />
    </RoleGroupGuard>
  );
}
