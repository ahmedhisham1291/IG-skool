import { describe, expect, it } from 'vitest';
import { cn, pathText } from './utils';

describe('cn', () => {
  it('joins classes and lets the last Tailwind class win', () => {
    expect(cn('px-2 py-1', false && 'hidden', 'px-4')).toBe('py-1 px-4');
  });
});

describe('pathText', () => {
  it('joins the parts of a path with the breadcrumb separator', () => {
    expect(pathText('Mathematics', 'Mensuration')).toBe('Mathematics › Mensuration');
    expect(pathText('Mathematics', '')).toBe('Mathematics');
  });
});
