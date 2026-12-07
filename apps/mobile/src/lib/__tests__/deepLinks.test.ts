import { safeSystemPath } from '../deepLinks';

describe('safeSystemPath', () => {
  it('opens home for any link from outside, whatever it names', () => {
    for (const path of [
      'igskool://parent/kids/10000000-0000-4000-8000-000000000007',
      'igskool://dev/gallery',
      '/kid/exam/x?attempt=1',
      'igskool://teacher/../parent',
      'https://evil.example/phish',
      'javascript:alert(1)',
      '',
    ]) {
      expect(safeSystemPath(path, false)).toBe('/');
      expect(safeSystemPath(path, true)).toBe('/');
    }
  });

  it('leaves the OAuth redirect to the waiting sign-in session', () => {
    expect(safeSystemPath('igskool://auth/callback?code=abcdefgh', false)).toBeNull();
    expect(safeSystemPath('igskool://auth/callback?code=abcdefgh', true)).toBe('/');
    expect(safeSystemPath('igskool://auth/callbackx', false)).toBe('/');
  });
});
