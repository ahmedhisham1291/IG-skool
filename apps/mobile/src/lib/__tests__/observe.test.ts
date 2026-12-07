import { observeConfig } from '../observe';

jest.mock('expo-observe', () => ({
  Observe: { configure: jest.fn() },
  ObserveRoot: { wrap: (c: unknown) => c },
  ObserveInteractiveMarker: () => null,
}));

describe('observeConfig', () => {
  it('sends only from a project linked to EAS', () => {
    expect(observeConfig(undefined, false).dispatchingEnabled).toBe(false);
    expect(observeConfig('', false).dispatchingEnabled).toBe(false);
    expect(observeConfig('a project id', false).dispatchingEnabled).toBe(true);
  });

  it('never records JavaScript error messages or network requests', () => {
    expect(observeConfig('a project id', true)).toEqual({
      environment: 'development',
      dispatchingEnabled: true,
      errorHandlingEnabled: false,
      networkTraces: false,
    });
  });
});
