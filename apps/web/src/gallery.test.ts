import { describe, expect, it, vi } from 'vitest';

import { strings } from './strings';

vi.mock('server-only', () => ({}));
const { gallery, galleryEntryById } = await import('./gallery');

describe('the gallery registry', () => {
  it('lists every screen named in strings.ts exactly once', () => {
    const ids = gallery.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...ids].sort()).toEqual(Object.keys(strings.gallery.screens).sort());
  });

  it('finds an entry by its route id, and nothing for an unknown one', () => {
    expect(galleryEntryById('settings')?.title).toBe(strings.gallery.screens.settings);
    expect(galleryEntryById('no-such-screen')).toBeUndefined();
  });
});
