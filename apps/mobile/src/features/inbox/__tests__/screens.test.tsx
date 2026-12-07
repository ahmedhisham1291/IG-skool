import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { NotificationSettingsView } from '../components/NotificationSettings';
import { PushOfferSheet } from '../components/PushOfferSheet';
import { SAMPLE_INBOX_NOW, sampleParentInbox } from '../model/samples';
import { InboxView } from '../screens/InboxScreen';

const words = strings.inbox;

function inboxProps() {
  return {
    role: 'parent' as const,
    state: { status: 'ready' as const, data: sampleParentInbox },
    unread: 2,
    now: SAMPLE_INBOX_NOW,
    permission: 'granted' as const,
    onOpen: jest.fn(),
    onMarkAll: jest.fn(),
    hasMore: false,
    loadingMore: false,
    onMore: jest.fn(),
    onRetry: jest.fn(),
    onTurnOn: jest.fn(),
    onOpenSettings: jest.fn(),
    turningOn: false,
  };
}

describe('InboxView', () => {
  it('leads with the unread count, opens a row and marks all read', async () => {
    const props = inboxProps();
    await render(<InboxView {...props} />);
    expect(screen.getByText(words.unread(2))).toBeTruthy();
    await fireEvent.press(
      screen.getByRole('button', {
        name: new RegExp(`^${words.unreadLabel}, ${words.kinds.exam_result}, Laila`),
      }),
    );
    expect(props.onOpen).toHaveBeenCalledWith(sampleParentInbox[0]);
    await fireEvent.press(screen.getByRole('button', { name: words.markAll }));
    expect(props.onMarkAll).toHaveBeenCalled();
    expect(screen.queryByTestId('push-card')).toBeNull();
  });

  it('says when everything is read and offers push while it is not on', async () => {
    const props = inboxProps();
    await render(
      <InboxView
        {...props}
        unread={0}
        state={{ status: 'ready', data: [] }}
        permission="undetermined"
      />,
    );
    expect(screen.getByText(words.upToDate)).toBeTruthy();
    expect(screen.getByText(words.empty.title)).toBeTruthy();
    expect(screen.queryByRole('button', { name: words.markAll })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: words.push.turnOn }));
    expect(props.onTurnOn).toHaveBeenCalled();
  });

  it('sends a person with push blocked to the phone settings', async () => {
    const props = inboxProps();
    await render(<InboxView {...props} permission="blocked" />);
    expect(screen.getByText(words.push.blocked)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.push.openSettings }));
    expect(props.onOpenSettings).toHaveBeenCalled();
  });
});

describe('PushOfferSheet', () => {
  it('names the child just added and answers both ways', async () => {
    const onTurnOn = jest.fn();
    const onNotNow = jest.fn();
    await render(
      <PushOfferSheet
        role="parent"
        reason={{ kind: 'kid_added', name: 'Nour' }}
        onTurnOn={onTurnOn}
        onNotNow={onNotNow}
        turningOn={false}
      />,
    );
    expect(screen.getByText(words.push.askAfterKid('Nour'))).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.push.turnOn }));
    await fireEvent.press(screen.getByRole('button', { name: words.push.notNow }));
    expect(onTurnOn).toHaveBeenCalled();
    expect(onNotNow).toHaveBeenCalled();
  });
});

describe('NotificationSettingsView', () => {
  function props() {
    return {
      permission: 'granted' as const,
      prefs: { status: 'ready' as const, data: { push: true, weekly_email: false } },
      showWeeklyEmail: true,
      onPush: jest.fn(),
      onWeeklyEmail: jest.fn(),
      onOpenSettings: jest.fn(),
      onRetry: jest.fn(),
      error: null,
    };
  }

  it('turns push and the weekly email off and on', async () => {
    const p = props();
    await render(<NotificationSettingsView {...p} />);
    const push = screen.getByRole('switch', { name: words.prefs.push });
    expect(push.props.accessibilityState).toMatchObject({ checked: true });
    await fireEvent.press(push);
    expect(p.onPush).toHaveBeenCalledWith(false);
    await fireEvent.press(screen.getByRole('switch', { name: words.prefs.weeklyEmail }));
    expect(p.onWeeklyEmail).toHaveBeenCalledWith(true);
  });

  it('shows the weekly email to parents only', async () => {
    await render(<NotificationSettingsView {...props()} showWeeklyEmail={false} />);
    expect(screen.queryByRole('switch', { name: words.prefs.weeklyEmail })).toBeNull();
  });

  it('reads push as off until the phone allows it, and links to settings when blocked', async () => {
    const p = props();
    const view = await render(<NotificationSettingsView {...p} permission="undetermined" />);
    expect(
      screen.getByRole('switch', { name: words.prefs.push }).props.accessibilityState,
    ).toMatchObject({
      checked: false,
    });
    await view.rerender(<NotificationSettingsView {...p} permission="blocked" />);
    expect(screen.queryByRole('switch', { name: words.prefs.push })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: words.push.openSettings }));
    expect(p.onOpenSettings).toHaveBeenCalled();
  });
});
