// The W25 design review, as tests: screen reader labels on the shared controls and Reduce
// Motion turning sheet slides into a cross-fade. Text at 200% is covered in kit.test.tsx.
import { render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';
import { HeaderButton, Row, Sheet } from '@/ui';
import { strings } from '@/strings';

describe('header controls', () => {
  it('names back and close for the screen reader', async () => {
    await render(
      <>
        <HeaderButton kind="back" onPress={jest.fn()} />
        <HeaderButton kind="close" onPress={jest.fn()} />
      </>,
    );
    expect(screen.getByRole('button', { name: strings.kit.back })).toBeTruthy();
    expect(screen.getByRole('button', { name: strings.kit.close })).toBeTruthy();
  });
});

describe('rows with two short lines', () => {
  it('shows each line and reads them all in order', async () => {
    await render(
      <Row title="Percentages" subtitle={['Exam, attempt 2 of 2', '2 Dec, 19:02']} last />,
    );
    expect(screen.getByText('Exam, attempt 2 of 2')).toBeTruthy();
    expect(screen.getByText('2 Dec, 19:02')).toBeTruthy();
    expect(screen.getByLabelText('Percentages, Exam, attempt 2 of 2, 2 Dec, 19:02')).toBeTruthy();
  });
});

describe('Reduce Motion', () => {
  afterEach(() => jest.restoreAllMocks());

  it('slides a sheet in by default', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
    await render(<Sheet visible title="Sign out?" onClose={jest.fn()} />);
    expect(screen.getByTestId('sheet').props.animationType).toBe('slide');
  });

  it('cross-fades a sheet when the system asks for less motion', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await render(<Sheet visible title="Sign out?" onClose={jest.fn()} />);
    expect(await screen.findByText('Sign out?')).toBeTruthy();
    expect(screen.getByTestId('sheet').props.animationType).toBe('fade');
  });
});
