import { describe, expect, it } from 'vitest';

import { MAX_IMAGE_ALT, MAX_NOTE_IMAGES, splitNotes } from '../images.ts';
import { packPictureLinks, pictureKindMatches, rewritePackPictures } from './pictures.ts';

const NAME_A = '0b4c3a52-1d2e-4f60-8a71-9b8c7d6e5f40.png';
const NAME_B = '1c5d4b63-2e3f-4a71-9b82-ac9d8e7f6051.jpg';

describe('packPictureLinks', () => {
  it('lists each linked file once, in order', () => {
    const notes =
      '## Trees\n\n![A tree](diagrams/tree.png)\n\nText\n  ![Again](diagrams/tree.png)  \n![B](diagrams/b.jpg)';
    expect(packPictureLinks(notes)).toEqual({ files: ['tree.png', 'b.jpg'], issues: [] });
  });

  it('ignores notes without pack pictures, and outside links stay text', () => {
    expect(packPictureLinks('No pictures. ![x](https://example.com/a.png)')).toEqual({
      files: [],
      issues: [],
    });
  });

  it('refuses a bad name, a link inside a sentence, and a missing or long alt text', () => {
    const notes = [
      '![A](diagrams/../secret.png)',
      '![A](diagrams/Tree.PNG)',
      '![A](diagrams/tree.svg)',
      'See ![A](diagrams/inline.png) here',
      '![](diagrams/empty.png)',
      `![${'x'.repeat(MAX_IMAGE_ALT + 1)}](diagrams/long.png)`,
    ].join('\n');
    expect(packPictureLinks(notes).issues).toEqual([
      { reason: 'name', file: '../secret.png' },
      { reason: 'name', file: 'Tree.PNG' },
      { reason: 'name', file: 'tree.svg' },
      { reason: 'line', file: 'inline.png' },
      { reason: 'alt', file: 'empty.png' },
      { reason: 'alt', file: 'long.png' },
    ]);
  });

  it('accepts an alt text of exactly the limit', () => {
    expect(packPictureLinks(`![${'x'.repeat(MAX_IMAGE_ALT)}](diagrams/a.png)`).issues).toEqual([]);
  });

  it('refuses more pictures than the notes may show', () => {
    const notes = Array.from(
      { length: MAX_NOTE_IMAGES + 1 },
      (_, i) => `![P ${i}](diagrams/p${i}.png)`,
    ).join('\n');
    expect(packPictureLinks(notes).issues).toEqual([{ reason: 'count' }]);
  });
});

describe('rewritePackPictures', () => {
  it('points every link at its stored picture, which the renderer then shows', () => {
    const notes =
      'Intro\r\n![A tree](diagrams/tree.png)\n![B](diagrams/b.jpg)\n![A tree](diagrams/tree.png)';
    const out = rewritePackPictures(notes, { 'tree.png': NAME_A, 'b.jpg': NAME_B });
    expect(out).toBe(
      `Intro\n![A tree](lesson-image:${NAME_A})\n![B](lesson-image:${NAME_B})\n![A tree](lesson-image:${NAME_A})`,
    );
    expect(splitNotes(out).filter((s) => s.t === 'image')).toHaveLength(3);
  });

  it('leaves a link without a stored picture alone, prototype names included', () => {
    const notes = '![A](diagrams/constructor)\n![B](diagrams/other.png)';
    expect(rewritePackPictures(notes, { 'tree.png': NAME_A })).toBe(notes);
  });
});

describe('pictureKindMatches', () => {
  it('matches the extension with the kind read from the bytes', () => {
    const png = { ext: 'png', contentType: 'image/png' } as const;
    const jpg = { ext: 'jpg', contentType: 'image/jpeg' } as const;
    expect(pictureKindMatches('a.png', png)).toBe(true);
    expect(pictureKindMatches('a.jpeg', jpg)).toBe(true);
    expect(pictureKindMatches('a.png', jpg)).toBe(false);
  });
});
