import { Stack } from 'expo-router';
import { RoleGroupGuard } from '@/features/auth';

export default function TeacherLayout() {
  return (
    <RoleGroupGuard group="teacher">
      <Stack screenOptions={{ headerShown: false }} />
    </RoleGroupGuard>
  );
}
