import { observeConfig } from '../observe';

jest.mock('expo-observe', () => ({
  Observe: { configure: jest.fn() },
  ObserveRoot: { wrap: (c: unknown) => c },
  ObserveInteractiveMarker: () => null,
}));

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
