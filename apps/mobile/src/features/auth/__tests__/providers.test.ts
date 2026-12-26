import { offeredProviders } from '../model/providers';

describe('offeredProviders', () => {
  it('offers nothing while no provider is set up', () => {
    for (const os of ['ios', 'android'])
      expect(offeredProviders([], os)).toEqual({ showApple: false, showGoogle: false });
  });

  it('offers both on the iPhone and Google alone on Android', () => {
    const both = ['apple', 'google'] as const;
    expect(offeredProviders(both, 'ios')).toEqual({ showApple: true, showGoogle: true });
    expect(offeredProviders(both, 'android')).toEqual({ showApple: false, showGoogle: true });
  });

  it('never offers Google without Apple on the iPhone', () => {
    expect(offeredProviders(['google'], 'ios')).toEqual({ showApple: false, showGoogle: false });
  });
});
