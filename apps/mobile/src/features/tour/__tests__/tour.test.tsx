import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { View } from 'react-native';
import { keptKeys } from '@/lib/keptKeys';
import { secureStorage } from '@/lib/secureStorage';
import { useSessionStore } from '@/lib/session';
import { strings } from '@/strings';
import { TourTarget, type TourTargetId } from '@/ui';
import { ReplayTourRow } from '../components/ReplayTourRow';
import { START_MS, TourHost } from '../components/TourHost';
import { useSeenStore } from '../hooks/useSeen';
import { cardTop, lit } from '../model/place';
import { NOTHING_SEEN, SEEN_PEOPLE_MAX, readSeen, withSeen } from '../model/seen';
import { TOURS, stepsHere, tourAt } from '../model/tours';

let mockPath = '/kid';
const mockNavigate = jest.fn();
jest.mock('expo-router', () => ({
  usePathname: () => mockPath,
  useRouter: () => ({ navigate: mockNavigate }),
}));
jest.mock('@/lib/secureStorage', () => ({
  secureStorage: { getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() },
}));

const words = strings.tour;
const KID = '00000000-0000-4000-8000-000000000001';

const page = (ids: TourTargetId[]) => (
  <TourHost role="kid">
    {ids.map((id) => (
      <TourTarget key={id} id={id}>
        <View />
      </TourTarget>
    ))}
  </TourHost>
);
const home = page(['learn.continue', 'learn.books']);
/** Time for the start, for a scroll and for a place that does not answer. */
const wait = (ms: number) => act(async () => jest.advanceTimersByTimeAsync(ms));
const press = async (id: string) => {
  await fireEvent.press(screen.getByTestId(id));
  await wait(500);
};
const stored = () =>
  readSeen(jest.mocked(secureStorage.setItem).mock.calls.at(-1)?.[1] ?? null)[KID];

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockPath = '/kid';
  jest.mocked(secureStorage.getItem).mockResolvedValue(null);
  jest.mocked(secureStorage.setItem).mockResolvedValue(undefined);
  useSeenStore.setState({ file: null, aside: new Set() });
  useSessionStore.setState({ ready: true, session: { userId: KID } });
});
afterEach(() => jest.useRealTimers());

async function open(node = home) {
  const view = await render(node);
  await wait(START_MS);
  await wait(500);
  return view;
}

describe('the tour over a page', () => {
  it('goes through the places that are there, back and forth, to its end', async () => {
    await open();
    expect(screen.getByText(words.kidHome.welcome.title)).toBeTruthy();
    expect(screen.getByText(words.step(1, 3))).toBeTruthy();
    await press('tour-next');
    expect(screen.getByText(words.kidHome.next.title)).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: words.back }));
    await wait(500);
    expect(screen.getByText(words.kidHome.welcome.title)).toBeTruthy();
    await press('tour-next');
    await press('tour-next');
    expect(screen.getByText(words.kidHome.books.title)).toBeTruthy();
    // The last step has Done in place of Skip.
    expect(screen.queryByTestId('tour-skip')).toBeNull();
    await press('tour-next');
    expect(screen.queryByTestId('tour')).toBeNull();
    // Followed to its end without the checkbox: away until the app is opened again.
    await wait(START_MS + 500);
    expect(screen.queryByTestId('tour')).toBeNull();
    expect(secureStorage.setItem).not.toHaveBeenCalled();
  });

  it('comes back at the next start after Skip alone', async () => {
    const view = await open();
    await press('tour-skip');
    await wait(START_MS + 500);
    expect(screen.queryByTestId('tour')).toBeNull();
    await view.unmount();
    useSeenStore.setState({ file: null, aside: new Set() });
    await open();
    expect(screen.getByTestId('tour')).toBeTruthy();
  });

  it('never comes back, on any page, once the checkbox is ticked', async () => {
    const view = await open();
    await fireEvent.press(screen.getByRole('checkbox', { name: words.never }));
    await press('tour-skip');
    expect(stored()).toEqual({ never: true });
    await view.unmount();
    jest
      .mocked(secureStorage.getItem)
      .mockResolvedValue(JSON.stringify({ [KID]: { never: true } }));
    useSeenStore.setState({ file: null, aside: new Set() });
    mockPath = '/kid/lesson/abc';
    await open(page(['lesson.parts']));
    expect(screen.queryByTestId('tour')).toBeNull();
  });

  it('waits for the page to load, and is not on other pages', async () => {
    const view = await open(page(['learn.continue']));
    expect(screen.queryByTestId('tour')).toBeNull();
    await view.unmount();
    mockPath = '/kid/inbox';
    await open();
    expect(screen.queryByTestId('tour')).toBeNull();
  });

  it('shows nothing while what was seen cannot be read', async () => {
    jest.mocked(secureStorage.getItem).mockRejectedValue(new Error('locked'));
    await open();
    expect(screen.queryByTestId('tour')).toBeNull();
  });

  it('can be asked for again', async () => {
    useSeenStore.setState({ file: { [KID]: { never: true } } });
    await render(<ReplayTourRow role="kid" />);
    await fireEvent.press(screen.getByTestId('replay-tour'));
    expect(mockNavigate).toHaveBeenCalledWith('/kid');
    expect(stored()).toEqual(NOTHING_SEEN);
  });
});

it('keeps one entry for each person, in one place', () => {
  expect(keptKeys.tours).toBe('tours.seen');
  expect(readSeen('not json')).toEqual({});
  expect(readSeen('{"a":{"never":"yes"}}')).toEqual({});
  let file = {};
  for (let i = 0; i <= SEEN_PEOPLE_MAX; i++) file = withSeen(file, `kid-${i}`, NOTHING_SEEN);
  expect(Object.keys(file)).toHaveLength(SEEN_PEOPLE_MAX);
  expect(Object.keys(file)[0]).toBe('kid-1');
  // Version 1 also kept which tours were followed to their end: they come back.
  expect(readSeen('{"a":{"never":false,"done":["kidHome"]}}')).toEqual({ a: { never: false } });
});

it('knows its page and leaves out the places that are not there', () => {
  expect(tourAt('kid', '/kid')?.id).toBe('kidHome');
  expect(tourAt('kid', '/kid/lesson/1')?.id).toBe('kidLesson');
  expect(tourAt('parent', '/parent/kids/1')?.id).toBe('parentKid');
  expect(tourAt('parent', '/parent/kids/new')).toBeUndefined();
  expect(tourAt('parent', '/parent/kids/1/mistakes')).toBeUndefined();
  expect(tourAt('parent', '/kid')).toBeUndefined();
  expect(stepsHere(TOURS[0]!, new Set(['learn.books'])).map((s) => s.target)).toEqual([
    undefined,
    'learn.books',
  ]);
});

it('puts the card under the light, over it, or at the foot of the screen', () => {
  const frame = { width: 390, height: 844, top: 50, bottom: 34 };
  const at = (y: number, height: number) =>
    lit({ x: 24, y, width: 342, height }, { x: 0, bottom: 0 }, frame);
  expect(at(60, 100)).toEqual({ x: 18, y: 54, width: 354, height: 112 });
  expect(at(900, 50)).toBeNull();
  expect(cardTop(at(60, 100), 280, frame)).toBe(178);
  expect(cardTop(at(780, 60), 280, frame)).toBe(774 - 12 - 280);
  expect(cardTop(at(60, 700), 280, frame)).toBe(844 - 34 - 12 - 280);
  expect(cardTop(null, 280, frame)).toBe(282);
});
