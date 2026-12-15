import { describe, expect, it } from 'vitest';
import { accessFactsFrom, canOpenLesson } from './access.ts';

describe('lesson access for display', () => {
  it('opens lessons only while the free period is exactly true', () => {
    expect(canOpenLesson(accessFactsFrom(true))).toBe(true);
    expect(canOpenLesson(accessFactsFrom(false))).toBe(false);
    expect(canOpenLesson(accessFactsFrom('true'))).toBe(false);
    expect(canOpenLesson(accessFactsFrom(undefined))).toBe(false);
  });

  it('with the free period on, a kid without access still sees lessons open', () => {
    const locked = { role: 'kid', access: 'ask_parent', ends_at: null } as const;
    expect(canOpenLesson(accessFactsFrom(true, locked))).toBe(true);
  });

  it("with the free period off, follows the kid's billing-state answer", () => {
    const open = { role: 'kid', access: 'open', ends_at: '2026-12-22T10:00:00Z' } as const;
    const locked = { role: 'kid', access: 'ask_parent', ends_at: null } as const;
    expect(canOpenLesson(accessFactsFrom(false, open))).toBe(true);
    expect(accessFactsFrom(false, open).accessEndsAt).toBe('2026-12-22T10:00:00Z');
    expect(canOpenLesson(accessFactsFrom(false, locked))).toBe(false);
    expect(canOpenLesson(accessFactsFrom(false, null))).toBe(false);
  });
});
