import { fireEvent, render, screen } from '@testing-library/react-native';
import { MAX_KIDS_PER_FAMILY } from '@ig-skool/shared';
import { Text } from 'react-native';
import { strings } from '@/strings';
import { ConsentStep } from '../components/ConsentStep';
import { KidDetailsStep } from '../components/KidDetailsStep';
import { KidDevice } from '../components/KidDevice';
import type { KidTabState } from '../components/KidTabBody';
import {
  SAMPLE_NOW,
  sampleAttempts,
  sampleConsent,
  sampleKids,
  sampleNewKid,
  sampleSections,
} from '../model/samples';
import { DeviceCodeView } from '../screens/DeviceCodeScreen';
import { EditKidView } from '../screens/EditKidScreen';
import { FamilyHomeView } from '../screens/FamilyHomeScreen';
import { KidView } from '../screens/KidScreen';
import { KidsListView } from '../screens/KidsListScreen';

const words = strings.family;
const laila = sampleKids[0] ?? sampleNewKid;

function homeProps() {
  return {
    title: 'Good evening, Mona',
    now: SAMPLE_NOW,
    onRetry: jest.fn(),
    onOpenKid: jest.fn(),
    onAdd: jest.fn(),
    onManage: jest.fn(),
  };
}

const fullFamily = Array.from({ length: MAX_KIDS_PER_FAMILY }, (_, i) => ({
  ...sampleNewKid,
  kid_id: `00000000-0000-4000-8000-0000000005${String(i).padStart(2, '0')}`,
  username: `child.${i}`,
}));

describe('FamilyHomeView', () => {
  it('leads with the summary, then one card per child that opens the child', async () => {
    const props = homeProps();
    await render(<FamilyHomeView {...props} state={{ status: 'ready', data: sampleKids }} />);
    expect(screen.getByText(words.home.summary(2, 12))).toBeTruthy();
    expect(screen.getByTestId('family-stats')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('kid-row-laila.h'));
    expect(props.onOpenKid).toHaveBeenCalledWith(laila.kid_id);
    await fireEvent.press(screen.getByRole('button', { name: words.home.manage }));
    expect(props.onManage).toHaveBeenCalled();
  });

  it('offers to add the first child when there is none', async () => {
    const props = homeProps();
    await render(<FamilyHomeView {...props} state={{ status: 'ready', data: [] }} />);
    expect(screen.getByText(words.home.empty.title)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.home.add }));
    expect(props.onAdd).toHaveBeenCalled();
  });

  it('stops adding when the family is full, and says why', async () => {
    const props = homeProps();
    await render(<FamilyHomeView {...props} state={{ status: 'ready', data: fullFamily }} />);
    expect(screen.getByText(words.list.full(MAX_KIDS_PER_FAMILY))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.home.add }));
    expect(props.onAdd).not.toHaveBeenCalled();
  });

  it('shows a failure with Retry', async () => {
    const props = homeProps();
    await render(
      <FamilyHomeView
        {...props}
        state={{ status: 'error', message: strings.errors.network, offline: true, retrying: false }}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.errorState.retry }));
    expect(props.onRetry).toHaveBeenCalled();
  });
});

describe('KidsListView', () => {
  it('stops adding when the family is full', async () => {
    const onAdd = jest.fn();
    await render(
      <KidsListView
        state={{ status: 'ready', data: fullFamily }}
        onRetry={jest.fn()}
        onOpenKid={jest.fn()}
        onAdd={onAdd}
        onBack={jest.fn()}
      />,
    );
    expect(screen.getByText(words.list.full(MAX_KIDS_PER_FAMILY))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.home.add }));
    expect(onAdd).not.toHaveBeenCalled();
  });
});

describe('adding a child', () => {
  const ready = { status: 'ready', data: sampleConsent } as const;
  function consentProps() {
    return {
      accepted: false,
      onToggle: jest.fn(),
      onContinue: jest.fn(),
      onRetry: jest.fn(),
      onBack: jest.fn(),
    };
  }

  it('shows the server text and needs the consent before Continue', async () => {
    const props = consentProps();
    const view = await render(<ConsentStep {...props} state={ready} />);
    expect(screen.getByText(/we keep their progress/)).toBeTruthy();
    expect(screen.getByText(words.consent.version(sampleConsent.version))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.consent.continue }));
    expect(props.onContinue).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('checkbox', { name: words.consent.accept }));
    expect(props.onToggle).toHaveBeenCalled();
    await view.rerender(<ConsentStep {...props} accepted state={ready} />);
    await fireEvent.press(screen.getByRole('button', { name: words.consent.continue }));
    expect(props.onContinue).toHaveBeenCalled();
  });

  it('offers no way on while the consent is loading or did not load', async () => {
    const props = consentProps();
    const view = await render(<ConsentStep {...props} state={{ status: 'loading' }} />);
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(screen.queryByRole('button', { name: words.consent.continue })).toBeNull();
    await view.rerender(
      <ConsentStep
        {...props}
        state={{ status: 'error', message: 'x', offline: false, retrying: false }}
      />,
    );
    expect(screen.getByText(words.consent.unavailable)).toBeTruthy();
    expect(screen.queryByRole('checkbox')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.errorState.retry }));
    expect(props.onRetry).toHaveBeenCalled();
    await view.rerender(
      <ConsentStep
        {...props}
        state={{ status: 'error', message: 'x', offline: true, retrying: false }}
      />,
    );
    expect(screen.getByText(strings.kit.errorState.offlineTitle)).toBeTruthy();
    expect(screen.queryByRole('button', { name: words.consent.continue })).toBeNull();
  });

  it('says when the words changed', async () => {
    await render(<ConsentStep {...consentProps()} changed state={ready} />);
    expect(screen.getByText(words.consent.changed)).toBeTruthy();
  });

  it('checks the details and sends the username lower-cased', async () => {
    const onSubmit = jest.fn();
    await render(
      <KidDetailsStep
        onSubmit={onSubmit}
        submitting={false}
        error={null}
        fieldError={null}
        onBack={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: words.form.add }));
    expect(await screen.findByText(words.form.validation.firstName)).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText(words.form.firstName), 'Nour');
    await fireEvent.changeText(screen.getByLabelText(words.form.username), 'Nour.H');
    expect(screen.queryByText(/password/i)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: words.form.add }));
    expect(await screen.findByText(words.form.validation.schoolYear)).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('radio', { name: words.form.year(9) }));
    await fireEvent.press(screen.getByRole('button', { name: words.form.add }));
    await screen.findByRole('button', { name: words.form.add });
    expect(onSubmit).toHaveBeenCalledWith(
      { firstName: 'Nour', username: 'nour.h', schoolYear: 9 },
      undefined,
    );
  });

  it('shows the school year with the name, and its loading and error states', async () => {
    const onSubmit = jest.fn();
    const onRetry = jest.fn();
    const props = {
      firstName: 'Laila',
      onRetry,
      onSubmit,
      submitting: false,
      error: null,
      onBack: jest.fn(),
    };
    const view = await render(<EditKidView {...props} schoolYear={{ status: 'loading' }} />);
    expect(screen.queryByRole('button', { name: words.form.save })).toBeNull();
    await view.rerender(
      <EditKidView
        {...props}
        schoolYear={{ status: 'error', message: 'failed', offline: false, retrying: false }}
      />,
    );
    expect(screen.getByText('failed')).toBeTruthy();
    await view.rerender(<EditKidView {...props} schoolYear={{ status: 'ready', data: 7 }} />);
    expect(
      screen.getByRole('radio', { name: words.form.year(7) }).props.accessibilityState,
    ).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByRole('radio', { name: words.form.year(8) }));
    await fireEvent.press(screen.getByRole('button', { name: words.form.save }));
    await screen.findByRole('button', { name: words.form.save });
    expect(onSubmit).toHaveBeenCalledWith({ firstName: 'Laila', schoolYear: 8 }, undefined);
  });

  it('puts a taken username under its field', async () => {
    await render(
      <KidDetailsStep
        onSubmit={jest.fn()}
        submitting={false}
        error={null}
        fieldError={{ field: 'username', message: strings.errors.username_taken }}
        onBack={jest.fn()}
        initial={{ firstName: 'Nour', username: 'nour' }}
      />,
    );
    expect(await screen.findByText(strings.errors.username_taken)).toBeTruthy();
  });
});

function kidProps(body: KidTabState) {
  return {
    kid: laila,
    now: SAMPLE_NOW,
    tab: body.tab,
    onTab: jest.fn(),
    body,
    onDeviceCode: jest.fn(),
    onEdit: jest.fn(),
    device: null,
    onRemove: jest.fn(),
    removing: false,
    removeError: null,
    onBack: jest.fn(),
  };
}

describe('KidView', () => {
  it('shows the Files tab only with files, and the files on it', async () => {
    const body: KidTabState = {
      tab: 'progress',
      state: { status: 'ready', data: sampleSections },
      onRetry: jest.fn(),
      onOpen: jest.fn(),
    };
    const view = await render(<KidView {...kidProps(body)} />);
    expect(screen.queryByRole('tab', { name: words.kid.files })).toBeNull();
    await view.rerender(
      <KidView {...kidProps(body)} tab="files" files={<Text>files from a teacher</Text>} />,
    );
    expect(screen.getByRole('tab', { name: words.kid.files })).toBeTruthy();
    expect(screen.getByText('files from a teacher')).toBeTruthy();
  });

  it('shows sections, switches views and opens the device code', async () => {
    const open = jest.fn();
    const props = kidProps({
      tab: 'progress',
      state: { status: 'ready', data: sampleSections },
      onRetry: jest.fn(),
      onOpen: open,
    });
    await render(<KidView {...props} />);
    await fireEvent.press(
      screen.getByRole('button', { name: strings.kit.disclosure.expand('Learner 8') }),
    );
    await fireEvent.press(screen.getByRole('button', { name: /^Chapter 1: Number/ }));
    expect(open).toHaveBeenCalledWith(sampleSections[0]?.section_id);
    await fireEvent.press(screen.getByRole('tab', { name: words.kid.attempts }));
    expect(props.onTab).toHaveBeenCalledWith('attempts');
    await fireEvent.press(screen.getByRole('button', { name: words.kid.deviceCode }));
    expect(props.onDeviceCode).toHaveBeenCalled();
  });

  it('opens the review of a closed attempt only', async () => {
    const open = jest.fn();
    const props = kidProps({
      tab: 'attempts',
      state: { status: 'ready', data: sampleAttempts },
      onRetry: jest.fn(),
      onOpen: open,
      hasMore: false,
      loadingMore: false,
      onMore: jest.fn(),
    });
    await render(<KidView {...props} />);
    await fireEvent.press(screen.getAllByRole('button', { name: /^Percentages/ })[0]!);
    expect(open).toHaveBeenCalledWith(sampleAttempts[0]?.attempt_id);
    expect(screen.queryByRole('button', { name: /^Standard form/ })).toBeNull();
  });

  it('asks once, naming the child, before removing', async () => {
    const props = kidProps({
      tab: 'progress',
      state: { status: 'loading' },
      onRetry: jest.fn(),
      onOpen: jest.fn(),
    });
    await render(<KidView {...props} />);
    await fireEvent.press(screen.getByRole('button', { name: words.kid.remove('Laila') }));
    expect(screen.getByText(words.kid.removeTitle('Laila'))).toBeTruthy();
    expect(props.onRemove).not.toHaveBeenCalled();
    const buttons = screen.getAllByRole('button', { name: words.kid.remove('Laila') });
    await fireEvent.press(buttons[buttons.length - 1]!);
    expect(props.onRemove).toHaveBeenCalledTimes(1);
  });
});

describe('KidDevice', () => {
  const base = { name: 'Laila', onSignOut: jest.fn(), signingOut: false, error: null };

  it('shows since when a device is signed in, and signs it out after one confirmation', async () => {
    const onSignOut = jest.fn();
    await render(
      <KidDevice
        {...base}
        onSignOut={onSignOut}
        state={{ status: 'ready', startedAt: '2026-12-06T14:05:00Z' }}
      />,
    );
    expect(screen.getByText(/^Signed in on a device since/)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.kid.device.signOut }));
    expect(screen.getByText(words.kid.device.confirmTitle('Laila'))).toBeTruthy();
    expect(onSignOut).not.toHaveBeenCalled();
    const buttons = screen.getAllByRole('button', { name: words.kid.device.signOut });
    await fireEvent.press(buttons[buttons.length - 1]!);
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it('offers no sign-out without a device, and a retry when it could not check', async () => {
    const view = await render(<KidDevice {...base} state={{ status: 'ready', startedAt: null }} />);
    expect(screen.getByText(words.kid.device.none)).toBeTruthy();
    expect(screen.queryByRole('button', { name: words.kid.device.signOut })).toBeNull();
    const onRetry = jest.fn();
    await view.rerender(<KidDevice {...base} state={{ status: 'error', onRetry }} />);
    await fireEvent.press(screen.getByRole('button', { name: strings.kit.errorState.retry }));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe('DeviceCodeView', () => {
  const now = { mono: 18_000, wall: 18_000 };
  const live = { code: '48207153', lifetimeMs: 600_000, issuedAt: { mono: 0, wall: 0 } };
  function props() {
    return {
      name: 'Laila',
      now,
      loading: false,
      error: null,
      onBack: jest.fn(),
      onRequest: jest.fn(),
      onShare: jest.fn(),
      onUseHere: jest.fn(),
      usingHere: false,
    };
  }

  it('shows the code as two groups of four with the time it has left', async () => {
    await render(<DeviceCodeView {...props()} issued={live} />);
    expect(screen.getByText('4820 7153')).toBeTruthy();
    expect(screen.getByText(words.device.left('9:42'))).toBeTruthy();
    expect(screen.getByText(words.device.rules('Laila'))).toBeTruthy();
  });

  it('shares the code, and uses it here only after a confirmation', async () => {
    const p = props();
    await render(<DeviceCodeView {...p} issued={live} />);
    await fireEvent.press(screen.getByRole('button', { name: words.device.share }));
    expect(p.onShare).toHaveBeenCalledWith('48207153');
    await fireEvent.press(screen.getByRole('button', { name: words.device.useHere }));
    expect(p.onUseHere).not.toHaveBeenCalled();
    expect(screen.getByText(words.device.useHereTitle)).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', { name: words.device.useHereConfirm('Laila') }),
    );
    expect(p.onUseHere).toHaveBeenCalledWith('48207153');
  });

  it('says when the code has expired and offers a new one', async () => {
    const p = props();
    const issued = { ...live, lifetimeMs: 17_000 };
    await render(<DeviceCodeView {...p} issued={issued} />);
    expect(screen.queryByText('4820 7153')).toBeNull();
    expect(screen.queryByRole('button', { name: words.device.share })).toBeNull();
    expect(screen.getByText(words.device.expired)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.device.again }));
    expect(p.onRequest).toHaveBeenCalled();
  });
});
