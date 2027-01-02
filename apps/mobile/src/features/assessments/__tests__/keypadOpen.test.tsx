// The kid brings the maths keypad up and puts it away (docs/adr/0200).
import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { KeypadButton } from '../components/KeypadButton';
import { AnswerBox } from '../components/AnswerBox';
import { useKeypadOpen, useKeypadStore } from '../hooks/useKeypadOpen';

const words = strings.assessments.keypad;
const noop = () => undefined;

function Pad({ verdict }: { verdict?: 'right' }) {
  const pad = useKeypadOpen();
  return (
    <>
      <AnswerBox
        text=""
        keyboard={false}
        onChangeText={noop}
        onUseKeypad={noop}
        onOpen={pad.open ? undefined : pad.show}
        verdict={verdict}
      />
      <KeypadButton open={pad.open} onToggle={pad.toggle} />
    </>
  );
}

beforeEach(() => useKeypadStore.setState({ open: false }));

it('is away at first, comes up with a press on the answer, and goes with the button', async () => {
  const view = await render(<Pad />);
  expect(screen.getByText(words.tapToAnswer)).toBeTruthy();
  await fireEvent.press(screen.getByTestId('answer-box'));
  expect(screen.getByText(words.placeholder)).toBeTruthy();
  // The next question keeps what the kid chose.
  await view.unmount();
  await render(<Pad />);
  await fireEvent.press(screen.getByRole('button', { name: words.hide }));
  expect(useKeypadStore.getState().open).toBe(false);
  expect(screen.getByRole('button', { name: words.show })).toBeTruthy();
});

it('does not open from an answer that is marked', async () => {
  await render(<Pad verdict="right" />);
  await fireEvent.press(screen.getByTestId('answer-box'));
  expect(useKeypadStore.getState().open).toBe(false);
});
