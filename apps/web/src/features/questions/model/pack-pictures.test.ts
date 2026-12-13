import { describe, expect, it } from 'vitest';

import { matchPackPictures } from './pack-pictures';

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const png = (name: string, size = 16) => {
  const bytes = new Uint8Array(size);
  bytes.set(PNG);
  return { name, bytes };
};
const notes = 'Text\n\n![A tree](diagrams/tree.png)\n\n![A line](diagrams/line.png)';

describe('matchPackPictures', () => {
  it('takes each linked picture by its file name and leaves extra files out', () => {
    const result = matchPackPictures(notes, [png('line.png'), png('tree.png'), png('extra.png')]);
    expect(result.ok && result.pictures.map((p) => [p.file, p.kind.ext])).toEqual([
      ['tree.png', 'png'],
      ['line.png', 'png'],
    ]);
  });

  it('reports a missing file, a file of the wrong type and one of another type than its name', () => {
    const jpeg = { name: 'line.png', bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xe0]) };
    expect(matchPackPictures(notes, [jpeg])).toEqual({
      ok: false,
      problems: [
        { reason: 'missing', file: 'tree.png' },
        { reason: 'type', file: 'line.png' },
      ],
    });
    const svg = { name: 'tree.png', bytes: new TextEncoder().encode('<svg></svg>') };
    expect(matchPackPictures(notes, [svg, png('line.png')])).toMatchObject({
      problems: [{ reason: 'type', file: 'tree.png' }],
    });
  });

  it('refuses a file over the picture limit and pictures over the total limit', () => {
    const big = png('tree.png', 2 * 1024 * 1024 + 1);
    expect(matchPackPictures(notes, [big, png('line.png')])).toMatchObject({
      problems: [{ reason: 'too_large' }, { reason: 'type', file: 'tree.png' }],
    });
    const half = png('tree.png', 1_000_000);
    expect(matchPackPictures(notes, [half, png('line.png', 1_000_000)])).toMatchObject({
      problems: [{ reason: 'too_large' }],
    });
  });

  it('passes on problems with the links themselves', () => {
    expect(matchPackPictures('See ![A](diagrams/a.png) here', [])).toEqual({
      ok: false,
      problems: [{ reason: 'line', file: 'a.png' }],
    });
  });
});
