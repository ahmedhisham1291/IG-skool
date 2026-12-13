import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { IDLE_PING_MS, IDLE_TIMEOUT_MS, IDLE_WARNING_MS } from './idle';

const migrations = fileURLToPath(new URL('../../../../../supabase/migrations/', import.meta.url));

/** The minutes of the newest public.panel_idle_limit() in the migrations: the server's limit. */
function serverLimitMinutes(): number | null {
  const files = readdirSync(migrations)
    .filter((name) => name.endsWith('.sql'))
    .sort();
  let minutes: number | null = null;
  for (const name of files) {
    const sql = readFileSync(`${migrations}${name}`, 'utf8');
    const found = /function public\.panel_idle_limit\(\)[\s\S]*?interval '(\d+) minutes'/.exec(sql);
    if (found?.[1]) minutes = Number(found[1]);
  }
  return minutes;
}

describe('the idle limit', () => {
  it('is the one the server enforces (panel_idle_limit(), adr 0049)', () => {
    expect(serverLimitMinutes()).toBe(30);
    expect(IDLE_TIMEOUT_MS).toBe(30 * 60 * 1000);
  });

  it('warns before the end and pings well within it', () => {
    expect(IDLE_WARNING_MS).toBeLessThan(IDLE_TIMEOUT_MS);
    expect(IDLE_PING_MS).toBeLessThan(IDLE_TIMEOUT_MS - IDLE_WARNING_MS);
  });
});
