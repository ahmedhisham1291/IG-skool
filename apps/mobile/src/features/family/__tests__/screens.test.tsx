import { fireEvent, render, screen } from '@testing-library/react-native';
import { MAX_KIDS_PER_FAMILY } from '@ig-skool/shared';
import { Text } from 'react-native';
import { strings } from '@/strings';
import { ConsentStep } from '../components/ConsentStep';
import { KidDetailsStep } from '../components/KidDetailsStep';
import type { KidTabState } from '../components/KidTabBody';
import {
  SAMPLE_NOW,
  sampleAttempts,
  sampleKids,
  sampleNewKid,
  sampleSections,
} from '../model/samples';
import { DeviceCodeView } from '../screens/DeviceCodeScreen';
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

describe('FamilyHomeView', () => {
  it('leads with the summary, then one card per child that opens the child', async () => {
    const props = homeProps();
    await render(<FamilyHomeView {...props} state={{ status: 'ready', data: sampleKids }} />);
    expect(screen.getByText(words.home.summary(2, 12))).toBeTruthy();
    expect(screen.getByTestId('family-stats')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('kid-card-laila.h'));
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
    const kids = Array.from({ length: MAX_KIDS_PER_FAMILY }, (_, i) => ({
      ...sampleNewKid,
      kid_id: `00000000-0000-4000-8000-0000000005${String(i).padStart(2, '0')}`,
      username: `child.${i}`,
    }));
    const onAdd = jest.fn();
    await render(
      <KidsListView
        state={{ status: 'ready', data: kids }}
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
  it('needs the consent before Continue', async () => {
    const onContinue = jest.fn();
    const onToggle = jest.fn();
    const view = await render(
      <ConsentStep
        accepted={false}
        onToggle={onToggle}
        onContinue={onContinue}
        onBack={jest.fn()}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: words.consent.continue }));
    expect(onContinue).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('checkbox', { name: words.consent.accept }));
    expect(onToggle).toHaveBeenCalled();
    await view.rerender(
      <ConsentStep accepted onToggle={onToggle} onContinue={onContinue} onBack={jest.fn()} />,
    );
    await fireEvent.press(screen.getByRole('button', { name: words.consent.continue }));
    expect(onContinue).toHaveBeenCalled();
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
    await fireEvent.changeText(
      screen.getByLabelText(words.form.password),
      'a sunny walk by the nile',
    );
    await fireEvent.press(screen.getByRole('button', { name: words.form.add }));
    await screen.findByRole('button', { name: words.form.add });
    expect(onSubmit).toHaveBeenCalledWith(
      { firstName: 'Nour', username: 'nour.h', password: 'a sunny walk by the nile' },
      undefined,
    );
  });

  it('puts a taken username under its field', async () => {
    await render(
      <KidDetailsStep
        onSubmit={jest.fn()}
        submitting={false}
        error={null}
        fieldError={{ field: 'username', message: strings.errors.username_taken }}
        onBack={jest.fn()}
        initial={{ firstName: 'Nour', username: 'nour', password: 'a sunny walk by the nile' }}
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
    onPassword: jest.fn(),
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
    await fireEvent.press(screen.getByRole('button', { name: /^Number/ }));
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

describe('DeviceCodeView', () => {
  const now = SAMPLE_NOW.getTime();
  const base = { name: 'Laila', now, loading: false, error: null, onBack: jest.fn() };

  it('shows the code with the time it has left', async () => {
    const issued = {
      code: '482913',
      expiresAt: new Date(now + 582_000).toISOString(),
      issuedAt: now - 18_000,
    };
    await render(<DeviceCodeView {...base} issued={issued} onRequest={jest.fn()} />);
    expect(screen.getByText('482 913')).toBeTruthy();
    expect(screen.getByText(words.device.left('9:42'))).toBeTruthy();
  });

  it('says when the code has expired and offers a new one', async () => {
    const onRequest = jest.fn();
    const issued = {
      code: '482913',
      expiresAt: new Date(now - 1_000).toISOString(),
      issuedAt: now - 601_000,
    };
    await render(<DeviceCodeView {...base} issued={issued} onRequest={onRequest} />);
    expect(screen.queryByText('482 913')).toBeNull();
    expect(screen.getByText(words.device.expired)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.device.again }));
    expect(onRequest).toHaveBeenCalled();
  });
});
