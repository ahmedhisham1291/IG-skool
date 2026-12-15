import { Stack } from 'expo-router';
import { LabScreen, labScreenOptions } from '@/features/labs';

export default function LabRoute() {
  return (
    <>
      <Stack.Screen options={labScreenOptions} />
      <LabScreen />
    </>
  );
}
