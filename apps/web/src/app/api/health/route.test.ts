import { describe, expect, it, vi } from 'vitest';

vi.mock('next/server', () => ({ connection: () => Promise.resolve() }));

import { GET, HEAD } from './route';

describe('/api/health', () => {
  it('answers a status and a time, uncached', async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    const body = await res.json();
    expect(Object.keys(body.data).sort()).toEqual(['status', 'time']);
    expect(body.data.status).toBe('ok');
  });

  it('answers HEAD without a body', async () => {
    const res = await HEAD();
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('');
  });
});
