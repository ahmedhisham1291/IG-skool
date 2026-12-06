import { render, screen } from '@testing-library/react-native';
import HomeScreen from '../app/index';
import { strings } from '@/strings';

jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return { SafeAreaView: View };
});

describe('HomeScreen', () => {
  it('shows the app name and the placeholder text', async () => {
    await render(<HomeScreen />);
    expect(screen.getByText(strings.home.body)).toBeTruthy();
    expect(screen.getByRole('header')).toBeTruthy();
  });
});
