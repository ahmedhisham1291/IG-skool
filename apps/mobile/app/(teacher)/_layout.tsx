import { Stack } from 'expo-router';
import { RoleGroupGuard } from '@/features/auth';
import { PushHost } from '@/features/inbox';
import { TeachersOff } from '@/features/teaching';
import { useFeature } from '@/lib/featureSwitches';

export default function TeacherLayout() {
  const on = useFeature('teachers');
  return (
    <RoleGroupGuard group="teacher">
      {on ? (
        <>
          <Stack screenOptions={{ headerShown: false }} />
          <PushHost role="teacher" />
        </>
      ) : (
        <TeachersOff />
      )}
    </RoleGroupGuard>
  );
}
