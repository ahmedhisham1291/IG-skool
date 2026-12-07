import { describe, expect, it } from 'vitest';

import {
  IMAGE_MAX_BYTES,
  checkImage,
  imageObjectName,
  isImageObjectName,
  sniffImage,
} from './image';

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50, 0]);
const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"></svg>');

describe('question images', () => {
  it('recognises PNG, JPEG and WebP by their bytes', () => {
    expect(sniffImage(png)?.ext).toBe('png');
    expect(sniffImage(jpeg)?.contentType).toBe('image/jpeg');
    expect(sniffImage(webp)?.ext).toBe('webp');
  });

  it('refuses SVG, empty and oversized files', () => {
    expect(checkImage(svg)).toEqual({ ok: false });
    expect(checkImage(new Uint8Array())).toEqual({ ok: false });
    const big = new Uint8Array(IMAGE_MAX_BYTES + 1);
    big.set(png);
    expect(checkImage(big)).toEqual({ ok: false });
    expect(checkImage(png).ok).toBe(true);
  });

  it('names objects the way the bucket policy allows', () => {
    const name = imageObjectName('30000000-0000-4000-8000-000000000001', {
      ext: 'png',
      contentType: 'image/png',
    });
    expect(isImageObjectName(name)).toBe(true);
    expect(isImageObjectName('../x.png')).toBe(false);
    expect(isImageObjectName('30000000-0000-4000-8000-000000000001.svg')).toBe(false);
  });
});
