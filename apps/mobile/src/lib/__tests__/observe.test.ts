import { observeConfig } from '../observe';

jest.mock('expo-observe', () => ({
  Observe: { configure: jest.fn(), setConsent: jest.fn(() => Promise.resolve()) },
  ObserveRoot: { wrap: (c: unknown) => c },
  ObserveInteractiveMarker: () => null,
}));

// A build made with APP_OBSERVE=on and linked to EAS: the case docs/adr/0105 must still hold in.
jest.mock('../env', () => ({ build: { easProjectId: 'a project id', observe: true } }));

interface ObserveMock {
  configure: jest.Mock;
  setConsent: jest.Mock;
}

/** A fresh copy of the module, so each test starts at a new launch. */
function launch() {
  let lib: typeof import('../observe') | undefined;
  let observe: ObserveMock | undefined;
  jest.isolateModules(() => {
    lib = jest.requireActual<typeof import('../observe')>('../observe');
    observe = jest.requireMock<{ Observe: ObserveMock }>('expo-observe').Observe;
  });
  if (!lib || !observe) throw new Error('not loaded');
  return { ...lib, observe };
}

/** The calls in order, as `configure:on|off` and `consent:<value>`. */
function calls(observe: ObserveMock): string[] {
  const configure = observe.configure.mock.calls.map((c, i) => ({
    at: observe.configure.mock.invocationCallOrder[i] ?? 0,
    what: `configure:${(c[0] as { dispatchingEnabled: boolean }).dispatchingEnabled ? 'on' : 'off'}`,
  }));
  const consent = observe.setConsent.mock.calls.map((c, i) => ({
    at: observe.setConsent.mock.invocationCallOrder[i] ?? 0,
    what: `consent:${String(c[0])}`,
  }));
  return [...configure, ...consent].sort((a, b) => a.at - b.at).map((c) => c.what);
}

describe('observeConfig', () => {
  it('sends only from a build with Observe on and linked to EAS', () => {
    expect(observeConfig(undefined, false, true).dispatchingEnabled).toBe(false);
    expect(observeConfig('', false, true).dispatchingEnabled).toBe(false);
    expect(observeConfig('a project id', false, true).dispatchingEnabled).toBe(true);
  });

  it('stays off by default (docs/adr/0105)', () => {
    expect(observeConfig('a project id', false, undefined).dispatchingEnabled).toBe(false);
    expect(observeConfig('a project id', false, false).dispatchingEnabled).toBe(false);
    expect(observeConfig('a project id', false, 'on').dispatchingEnabled).toBe(false);
  });

  it('never records JavaScript error messages or network requests', () => {
    expect(observeConfig('a project id', true, true)).toEqual({
      environment: 'development',
      dispatchingEnabled: true,
      errorHandlingEnabled: false,
      networkTraces: false,
    });
  });
});

describe('Observe follows the role (docs/adr/0105)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does not dispatch at launch, before the role is known, even with the build flag on', () => {
    const { startObserve, observe } = launch();
    startObserve();
    expect(calls(observe)).toEqual(['configure:off']);
  });

  it("revokes consent for a kid's session and never grants it", () => {
    const { observeForRole, observe } = launch();
    observeForRole('kid');
    expect(calls(observe)).toEqual(['configure:off', 'consent:not-granted']);
  });

  it("grants consent, then dispatches, for a parent's session", () => {
    const { observeForRole, observe } = launch();
    observeForRole('parent');
    expect(calls(observe)).toEqual(['consent:granted', 'configure:on']);
  });

  it('makes no new call for the same role again', () => {
    const { observeForRole, observe } = launch();
    observeForRole('parent');
    observeForRole('parent');
    observeForRole('kid');
    observeForRole('kid');
    expect(calls(observe)).toEqual([
      'consent:granted',
      'configure:on',
      'configure:off',
      'consent:not-granted',
    ]);
  });

  it('revokes consent once the phone is signed out', () => {
    const { observeForRole, observe } = launch();
    observeForRole('teacher');
    observe.configure.mockClear();
    observe.setConsent.mockClear();
    observeForRole(null);
    expect(calls(observe)).toEqual(['configure:off', 'consent:not-granted']);
  });
});
