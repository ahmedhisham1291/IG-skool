import { IMAGE_LINK_SECONDS } from '@ig-skool/shared';
import { IMAGE_REFRESH_MS, imageKeys, issuedAt } from '../model/links';

describe('image links', () => {
  it('renews links a minute before they expire', () => {
    expect(IMAGE_REFRESH_MS).toBe((IMAGE_LINK_SECONDS - 60) * 1000);
    const at = issuedAt({ images: [], expires_at: '2026-12-06T18:10:00.000Z' });
    expect(new Date(at).toISOString()).toBe('2026-12-06T18:00:00.000Z');
  });

  it('keys links by attempt or lesson', () => {
    expect(imageKeys.of({ kind: 'lesson', lesson_id: 'l1' })).toEqual(['images', 'lesson', 'l1']);
    expect(imageKeys.of({ kind: 'attempt', attempt_id: 'a1' })).toEqual([
      'images',
      'attempt',
      'a1',
    ]);
    expect(imageKeys.of(null)).toEqual(['images', 'none', '']);
  });
});
