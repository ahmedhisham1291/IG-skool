import { dbError } from '../db';

// What supabase-js hands over (docs/adr/0138): a gateway's page has no code, a request that got
// no answer carries the words of `fetch`.
describe('dbError', () => {
  it.each([
    ['a refused read', { code: '42501', message: 'permission denied' }, 'forbidden'],
    ['no signal', { code: '', message: 'TypeError: Network request failed' }, 'network'],
    ['no signal, Expo fetch', { message: 'Error: fetch failed: offline' }, 'network'],
    ["a gateway's page", { message: '<html>down</html>' }, 'unavailable'],
    ['an empty answer', { code: '', message: '' }, 'unavailable'],
    ['no database behind the API', { code: 'PGRST000', message: 'no connection' }, 'unavailable'],
    ['any other database error', { code: 'XX000', message: 'odd' }, 'internal'],
  ])('%s', (_name, error, code) => {
    expect(dbError(error, 'lessons').code).toBe(code);
  });
});
