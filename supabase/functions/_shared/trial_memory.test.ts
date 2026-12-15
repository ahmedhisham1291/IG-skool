import assert from 'node:assert/strict';
import { parseEnv } from './env.ts';
import { TEST_TRIAL_MEMORY_KEY_B64 } from './testing/fakes.ts';
import { importTrialMemoryKey, memoryHashes, memoryValues } from './trial_memory.ts';

const base = {
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_ANON_KEY: 'anon words',
  SUPABASE_SERVICE_ROLE_KEY: 'service words',
};

Deno.test('trial memory: TRIAL_MEMORY_KEY is optional and must be 32 bytes', () => {
  assert.equal(parseEnv(base).trialMemoryKey, null);
  assert.equal(
    parseEnv({ ...base, TRIAL_MEMORY_KEY: TEST_TRIAL_MEMORY_KEY_B64 }).trialMemoryKey,
    TEST_TRIAL_MEMORY_KEY_B64,
  );
  const short = parseEnv({ ...base, TRIAL_MEMORY_KEY: btoa('short') });
  assert.equal(short.trialMemoryKey, null);
  assert.ok(short.warnings.includes('env.trial_memory_key_invalid'));
});

Deno.test('trial memory: normalised values, Apple and Google only, no duplicates', () => {
  assert.deepEqual(
    memoryValues({
      email: '  Mona@Example.COM ',
      identities: [
        { provider: 'apple', subject: 'apple subject' },
        { provider: 'email', subject: 'ignored' },
        { provider: 'google', subject: 'google subject' },
      ],
      phone: '+201001234821',
    }),
    [
      'email:mona@example.com',
      'apple:apple subject',
      'google:google subject',
      'phone:+201001234821',
    ],
  );
  assert.deepEqual(memoryValues({ email: null, identities: [], phone: null }), []);
});

Deno.test(
  'trial memory: keyed hashes, stable for the key, different under another key',
  async () => {
    const facts = { email: 'mona@example.com', identities: [], phone: null };
    const key = await importTrialMemoryKey(TEST_TRIAL_MEMORY_KEY_B64);
    const other = await importTrialMemoryKey(btoa('another fixed key for these test'));
    const [a] = await memoryHashes(key, facts);
    const [b] = await memoryHashes(key, { ...facts, email: 'MONA@example.com' });
    const [c] = await memoryHashes(other, facts);
    assert.match(a ?? '', /^[0-9a-f]{64}$/);
    assert.equal(a, b);
    assert.notEqual(a, c);
    assert.doesNotMatch(a ?? '', /mona/);
  },
);
