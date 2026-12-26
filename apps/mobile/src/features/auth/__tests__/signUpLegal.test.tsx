import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { SignUpView } from '../screens/SignUpScreen';

const words = strings.auth.signUp;

function props() {
  return {
    onSubmit: jest.fn(),
    onProvider: jest.fn(),
    submitting: false,
    providerBusy: null,
    error: null,
    onSignIn: jest.fn(),
  };
}

describe('SignUpView providers', () => {
  it('shows email sign-up alone while no provider is set up', async () => {
    await render(<SignUpView {...props()} />);
    expect(screen.queryByRole('button', { name: words.apple })).toBeNull();
    expect(screen.queryByRole('button', { name: words.google })).toBeNull();
    expect(screen.queryByText(words.or)).toBeNull();
  });

  it('starts the provider that was pressed', async () => {
    const view = props();
    await render(<SignUpView {...view} showApple showGoogle />);
    await fireEvent.press(screen.getByRole('button', { name: words.google }));
    expect(view.onProvider).toHaveBeenCalledWith('google');
  });
});

describe('SignUpView legal links', () => {
  it('opens the privacy policy and the terms before an account exists', async () => {
    const onLegal = jest.fn();
    await render(<SignUpView {...props()} legalPages={['privacy', 'terms']} onLegal={onLegal} />);
    await fireEvent.press(screen.getByRole('button', { name: words.legal.privacy }));
    await fireEvent.press(screen.getByRole('button', { name: words.legal.terms }));
    expect(onLegal.mock.calls).toEqual([['privacy'], ['terms']]);
  });

  it('hides the links while the web panel address is not set', async () => {
    await render(<SignUpView {...props()} legalPages={[]} />);
    expect(screen.queryByRole('button', { name: words.legal.privacy })).toBeNull();
    expect(screen.getByText(words.terms)).toBeTruthy();
  });
});
