import { fireEvent, render, screen } from '@testing-library/react-native';
import { BookOpen } from 'lucide-react-native';
import {
  Arc,
  Button,
  CodeInput,
  EmptyState,
  ErrorState,
  PasswordInput,
  Row,
  Segmented,
  StrengthMeter,
  Text,
  cleanCode,
} from '@/ui';
import { strings } from '@/strings';

describe('Text', () => {
  it('marks titles as headers and caps font scaling at 200%', async () => {
    await render(<Text variant="title">Sign in</Text>);
    const title = screen.getByRole('header');
    expect(title.props.maxFontSizeMultiplier).toBe(2);
  });
});

describe('Button', () => {
  it('calls back when pressed', async () => {
    const onPress = jest.fn();
    await render(<Button label="Start exam" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Start exam' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('is busy and does not fire while loading', async () => {
    const onPress = jest.fn();
    await render(<Button label="Send code" onPress={onPress} loading />);
    const button = screen.getByRole('button', { name: 'Send code' });
    expect(button.props.accessibilityState).toMatchObject({ busy: true, disabled: true });
    await fireEvent.press(button);
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe('CodeInput', () => {
  it('keeps digits only, so pasted text works', () => {
    expect(cleanCode('Your code: 123 456', 6)).toBe('123456');
    expect(cleanCode('12-34-56-78', 6)).toBe('123456');
  });

  it('reads Arabic-Indic digits from an Arabic number pad as 0-9', () => {
    expect(cleanCode('١٢٣٤٥٦', 6)).toBe('123456');
    expect(cleanCode('۱۲۳۴ ۵۶۷۸', 8)).toBe('12345678');
  });

  it('reports the full code once when the last digit arrives', async () => {
    const onChangeText = jest.fn();
    const onComplete = jest.fn();
    await render(
      <CodeInput label="Code" value="" onChangeText={onChangeText} onComplete={onComplete} />,
    );
    await fireEvent.changeText(screen.getByLabelText('Code'), '482 193');
    expect(onChangeText).toHaveBeenCalledWith('482193');
    expect(onComplete).toHaveBeenCalledWith('482193');
  });

  it('shows its error under the cells', async () => {
    await render(
      <CodeInput label="Code" value="12" onChangeText={jest.fn()} error="Enter all 6 digits." />,
    );
    expect(screen.getByText('Enter all 6 digits.')).toBeTruthy();
  });
});

describe('PasswordInput', () => {
  it('shows and hides the password', async () => {
    await render(<PasswordInput label="Password" value="secret" onChangeText={jest.fn()} />);
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.password.show }));
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
    expect(screen.getByRole('button', { name: strings.kit.password.hide })).toBeTruthy();
  });

  it('asks password managers for a new password when it is one', async () => {
    await render(
      <PasswordInput
        label="New password"
        value=""
        onChangeText={jest.fn()}
        purpose="new"
        strength={0}
      />,
    );
    expect(screen.getByLabelText('New password').props.autoComplete).toBe('new-password');
  });

  it('gives no verdict before anything is typed', async () => {
    await render(<StrengthMeter level={0} />);
    expect(screen.queryByText(strings.kit.strength[1])).toBeNull();
    expect(screen.getByRole('progressbar').props.accessibilityValue).toMatchObject({ now: 0 });
  });

  it('speaks the strength', async () => {
    await render(<StrengthMeter level={3} />);
    const meter = screen.getByRole('progressbar');
    expect(meter.props.accessibilityValue).toMatchObject({ now: 3, text: strings.kit.strength[3] });
  });
});

describe('Segmented', () => {
  it('changes the value and marks the selected tab', async () => {
    const onChange = jest.fn();
    await render(
      <Segmented
        accessibilityLabel="Part"
        value="notes"
        onChange={onChange}
        options={[
          { value: 'notes', label: 'Notes' },
          { value: 'quiz', label: 'Quiz' },
        ]}
      />,
    );
    expect(screen.getByRole('tab', { name: 'Notes' }).props.accessibilityState.selected).toBe(true);
    await fireEvent.press(screen.getByRole('tab', { name: 'Quiz' }));
    expect(onChange).toHaveBeenCalledWith('quiz');
    await fireEvent.press(screen.getByRole('tab', { name: 'Notes' }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('Arc', () => {
  it('speaks its value as a percentage and clamps it', async () => {
    await render(<Arc progress={1.4} accessibilityLabel="Lesson progress" />);
    const arc = screen.getByRole('progressbar', { name: 'Lesson progress' });
    expect(arc.props.accessibilityValue).toMatchObject({ now: 100, text: '100%' });
  });

  it('never speaks a full arc before it is full', async () => {
    await render(<Arc progress={0.996} accessibilityLabel="Lesson progress" />);
    const arc = screen.getByRole('progressbar', { name: 'Lesson progress' });
    expect(arc.props.accessibilityValue).toMatchObject({ now: 99, text: '99%' });
  });

  it('takes the spoken number from the caller when the value has a mark of its own', async () => {
    await render(
      <Arc
        progress={0.896}
        accessibilityLabel="Video"
        accessibilityValueNow={89}
        accessibilityValueText="89%"
      />,
    );
    const arc = screen.getByRole('progressbar', { name: 'Video' });
    expect(arc.props.accessibilityValue).toMatchObject({ now: 89, text: '89%' });
  });
});

describe('Row', () => {
  it('reads title, subtitle and value together and opens on press', async () => {
    const onPress = jest.fn();
    await render(<Row title="Number" subtitle="Fractions" value="7 of 12" onPress={onPress} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Number, Fractions, 7 of 12' }));
    expect(onPress).toHaveBeenCalled();
  });
});

describe('Empty and error states', () => {
  it('offers one action', async () => {
    const onAction = jest.fn();
    await render(
      <EmptyState
        icon={BookOpen}
        title="Nothing yet"
        body="Soon."
        actionLabel="Open lessons"
        onAction={onAction}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Open lessons' }));
    expect(onAction).toHaveBeenCalled();
  });

  it('shows the offline state with Retry', async () => {
    const onRetry = jest.fn();
    await render(<ErrorState offline onRetry={onRetry} />);
    expect(screen.getByText(strings.kit.errorState.offlineTitle)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.errorState.retry }));
    expect(onRetry).toHaveBeenCalled();
  });
});
