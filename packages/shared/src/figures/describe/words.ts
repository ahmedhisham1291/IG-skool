// Small words of the descriptions.
import { num } from '../scene.ts';

/** `a, b and c` */
export function list(items: readonly string[]): string {
  if (items.length < 2) return items[0] ?? '';
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1) ?? ''}`;
}
export const plural = (n: number, one: string, many = `${one}s`) =>
  `${num(n)} ${n === 1 ? one : many}`;
export const at = (p: readonly [number, number]) => `(${num(p[0])}, ${num(p[1])})`;
/** Sentences joined with single spaces; empty ones left out. */
export const say = (...parts: (string | false | undefined)[]) =>
  parts.filter((p): p is string => typeof p === 'string' && p !== '').join(' ');
export const named = (name: string | undefined, fallback: string) => name ?? fallback;
export const SKETCH = 'Not drawn to scale.';

/** How big a sector looks, as the eye judges it. */
export function partOfCircle(part: number): string {
  if (Math.abs(part - 0.5) < 0.002) return 'half of the circle';
  if (Math.abs(part - 0.25) < 0.002) return 'a quarter of the circle';
  if (part > 0.5) return 'more than half of the circle';
  return part > 0.25 ? 'between a quarter and a half' : 'less than a quarter';
}
