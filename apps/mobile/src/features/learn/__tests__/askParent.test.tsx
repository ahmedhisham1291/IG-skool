// Payments (docs/adr/0085): a kid whose lessons are locked is told to ask the parent. The kid's
// screens never show a price, a plan or a purchase control, and while the free period is on
// nothing changes: billing-state is not even asked.
import { AppError } from '@ig-skool/shared';
import { render, screen } from '@testing-library/react-native';
import { callFunction } from '@/lib/functions';
import { strings } from '@/strings';
import { fetchLessonsOpen, fetchOutline } from '../api/outline';
import { sampleOutline } from '../model/samples';
import { LearnView } from '../screens/LearnScreen';

let mockFreePeriod: unknown = true;

/** An empty counted list that takes `.not()`, `.order()` and `.range()`, as the outline pages it. */
function mockEmptyList(): object {
  const answer = { data: [], error: null, count: 0 };
  const list: object = Object.assign(Promise.resolve(answer), {
    not: () => list,
    order: () => list,
    range: () => list,
  });
  return list;
}

jest.mock('@/lib/db', () => ({
  ...jest.requireActual('@/lib/db'),
  db: () => ({
    from: () => ({
      // The lesson labs and recap covers are read whole (a thenable); app_settings by key.
      select: () =>
        Object.assign(mockEmptyList(), {
          // `is_free = true` is a list, app_settings by key one row.
          eq: () => ({
            order: () => mockEmptyList(),
            maybeSingle: () => Promise.resolve({ data: { value: mockFreePeriod }, error: null }),
          }),
        }),
    }),
    rpc: () => mockEmptyList(),
  }),
}));

jest.mock('@/lib/functions', () => ({
  ...jest.requireActual('@/lib/functions'),
  callFunction: jest.fn(),
}));

const billing = jest.mocked(callFunction);
const SALES = /EGP|price|pay|buy|purchase|subscri|plan|Pro \d|upgrade|\d+ ?(a|per) (month|year)/i;

beforeEach(() => {
  billing.mockReset();
  mockFreePeriod = true;
});

describe('lessons open for a kid', () => {
  it('while the free period is on, lessons are open and billing-state is not asked', async () => {
    await expect(fetchLessonsOpen()).resolves.toBe(true);
    expect(billing).not.toHaveBeenCalled();
  });

  it('with it off, follows the kid billing-state answer', async () => {
    mockFreePeriod = false;
    billing.mockImplementation((_n, _b, { parse }) =>
      Promise.resolve(parse({ role: 'kid', access: 'ask_parent', ends_at: null })),
    );
    await expect(fetchLessonsOpen()).resolves.toBe(false);
    billing.mockImplementation((_n, _b, { parse }) =>
      Promise.resolve(parse({ role: 'kid', access: 'open', ends_at: '2026-12-22T10:00:00Z' })),
    );
    await expect(fetchLessonsOpen()).resolves.toBe(true);
    expect(billing).toHaveBeenCalledWith('billing-state', {}, expect.anything());
  });
});

describe('the outline with the free period off', () => {
  beforeEach(() => {
    mockFreePeriod = false;
    // billing-state answers a parent or a kid only: a teacher gets forbidden.
    billing.mockRejectedValue(new AppError('forbidden'));
  });

  it("a teacher's view of a kid does not ask billing-state, and resolves", async () => {
    await expect(fetchOutline('a kid of the class', false)).resolves.toMatchObject({
      open: true,
    });
    expect(billing).not.toHaveBeenCalled();
  });

  it("the kid's own outline still asks billing-state", async () => {
    billing.mockImplementation((_n, _b, { parse }) =>
      Promise.resolve(parse({ role: 'kid', access: 'ask_parent', ends_at: null })),
    );
    await expect(fetchOutline('the kid', true)).resolves.toMatchObject({
      open: false,
      someOpen: false,
    });
    expect(billing).toHaveBeenCalledWith('billing-state', {}, expect.anything());
  });
});

describe('the locked kid screen', () => {
  it('says the lessons are not included, with no price and no purchase control', async () => {
    await render(
      <LearnView
        title="Hi"
        state={{ status: 'ready', data: sampleOutline(false) }}
        onRetry={jest.fn()}
        onOpenLesson={jest.fn()}
        onOpenSection={jest.fn()}
      />,
    );
    expect(screen.getByText(strings.learn.lockedNotice)).toBeTruthy();
    expect(screen.queryAllByText(SALES)).toHaveLength(0);
    expect(screen.queryAllByRole('button', { name: SALES })).toHaveLength(0);
    expect(screen.queryAllByLabelText(SALES)).toHaveLength(0);
  });

  it('no kid lesson text names a price or plan, or hints at who could pay', () => {
    const kidTexts = JSON.stringify(strings.learn);
    expect(kidTexts).not.toMatch(SALES);
    expect(kidTexts).not.toMatch(/ask (your|a) parent/i);
  });
});
