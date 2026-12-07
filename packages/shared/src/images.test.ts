import { describe, expect, it } from 'vitest';
import {
  checkImage,
  isImageObjectName,
  lessonImageMarkdown,
  lessonImagePath,
  MAX_NOTE_IMAGES,
  noteImageNames,
  splitNotes,
} from './images.ts';
import { imageUrlRequest } from './api/images.ts';

const NAME = '0b5c8a2e-1f3d-4c6b-9a7e-2d4f6a8c0e1b.png';

describe('image checks', () => {
  it('accepts png, jpeg and webp by their bytes only', () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]);
    expect(checkImage(png)).toEqual({ ok: true, kind: { ext: 'png', contentType: 'image/png' } });
    expect(checkImage(new TextEncoder().encode('<svg onload=x>'))).toEqual({ ok: false });
    expect(checkImage(new Uint8Array())).toEqual({ ok: false });
  });

  it('knows a stored name', () => {
    expect(isImageObjectName(NAME)).toBe(true);
    expect(isImageObjectName(`../${NAME}`)).toBe(false);
    expect(isImageObjectName('x.svg')).toBe(false);
  });
});

describe('pictures in notes', () => {
  it('cuts notes into text and pictures of our own storage', () => {
    const md = `# Angles\nText $x$\n\n![A right angle](lesson-image:${NAME})\nMore`;
    expect(splitNotes(md)).toEqual([
      { t: 'text', v: '# Angles\nText $x$\n' },
      { t: 'image', name: NAME, alt: 'A right angle' },
      { t: 'text', v: 'More' },
    ]);
  });

  it('keeps outside addresses, html and odd names as text', () => {
    for (const line of [
      '![x](https://example.org/a.png)',
      '<img src="https://example.org/a.png">',
      '![x](lesson-image:../secret.png)',
      `![x](lesson-image:${NAME}) and more`,
      `![x](lesson-image:${NAME.replace('.png', '.svg')})`,
    ]) {
      expect(splitNotes(line)).toEqual([{ t: 'text', v: line }]);
    }
  });

  it('caps the pictures and lists names once', () => {
    const line = `![a](lesson-image:${NAME})`;
    const md = Array.from({ length: MAX_NOTE_IMAGES + 2 }, () => line).join('\n');
    expect(splitNotes(md).filter((s) => s.t === 'image')).toHaveLength(MAX_NOTE_IMAGES);
    expect(noteImageNames(md)).toEqual([NAME]);
  });

  it('writes a reference the reader reads back', () => {
    const line = lessonImageMarkdown(NAME, ' A [tricky]\nlabel ');
    expect(splitNotes(line)).toEqual([{ t: 'image', name: NAME, alt: 'A  tricky  label' }]);
    expect(lessonImagePath('l1', NAME)).toBe(`l1/${NAME}`);
  });
});

describe('image-url request', () => {
  it('is strict', () => {
    const id = '7d1f0c2a-3b4e-4f6a-8c9d-0e1f2a3b4c5d';
    expect(imageUrlRequest.safeParse({ kind: 'lesson', lesson_id: id }).success).toBe(true);
    expect(imageUrlRequest.safeParse({ kind: 'lesson', lesson_id: id, x: 1 }).success).toBe(false);
    expect(
      imageUrlRequest.safeParse({ kind: 'attempt', attempt_id: id, question_ids: [] }).success,
    ).toBe(false);
  });
});
