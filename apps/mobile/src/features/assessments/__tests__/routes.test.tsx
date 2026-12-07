// The players live in app/(kid)/(study)/kid/...: the same /kid/... addresses as the tabs, but in
// the (kid) stack above them, so they cover the tab bar and Back returns to the lesson.
import { Stack, Tabs, router } from 'expo-router';
import { act, renderRouter, screen } from 'expo-router/testing-library';
import { Text } from 'react-native';
import { assessmentRoutes } from '../model/routes';

const ID = '00000000-0000-4000-8000-000000000200';

it('opens a player above the tabs and goes back', async () => {
  await renderRouter(
    {
      _layout: () => <Stack screenOptions={{ headerShown: false }} />,
      '(kid)/_layout': () => <Stack screenOptions={{ headerShown: false }} />,
      '(kid)/kid/_layout': () => (
        <Tabs>
          <Tabs.Screen name="index" />
        </Tabs>
      ),
      '(kid)/kid/index': () => <Text>learn</Text>,
      '(kid)/(study)/kid/quiz/[assessmentId]': () => <Text>quiz</Text>,
      '(kid)/(study)/kid/exam/[assessmentId]': () => <Text>exam</Text>,
    },
    { initialUrl: '/kid' },
  );
  await act(async () => router.push(assessmentRoutes.exam(ID)));
  expect(screen).toHavePathname(`/kid/exam/${ID}`);
  expect(screen.getByText('exam')).toBeTruthy();
  await act(async () => router.back());
  expect(screen).toHavePathname('/kid');
  await act(async () => router.push(assessmentRoutes.quiz(ID)));
  expect(screen.getByText('quiz')).toBeTruthy();
});
