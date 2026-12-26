import { render, screen } from '@testing-library/react-native';
import { TeachersOff } from '../screens/TeachersOff';
import { strings } from '@/strings';

jest.mock('@/features/home', () => ({
  AccountScreen: ({ children }: { children: React.ReactNode }) => children,
}));

it('says nothing about teachers or classes while they are switched off', async () => {
  await render(<TeachersOff />);
  expect(screen.getByText(strings.teaching.classes.hidden.title)).toBeTruthy();
  expect(screen.queryByText(/teacher|class/i)).toBeNull();
});
