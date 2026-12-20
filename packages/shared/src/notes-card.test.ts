import { describe, expect, it } from 'vitest';
import { cardParts, isStyledCard, plainMarkdown } from './notes-card.ts';

const lessonCard = [
  '## Remember',
  '$${A = \\pi r^2}$$',
  '',
  '## Key points',
  '- $r$ is the radius',
  '- square first',
  '',
  '## Example',
  'For $r = 3$: ${A = 9\\pi}$.',
  '',
  '## Watch out',
  'Do not use the diameter.',
].join('\n');

const recapCard = [
  '## Remember',
  '- Area of a circle.',
  '- Circumference.',
  '## Key formulas',
  '$${A = \\pi r^2}$$',
  '## Watch out',
  'Radius, not diameter.',
].join('\n');

describe('cardParts', () => {
  it("draws a lesson card's Remember as a formula box and Watch out as a warning", () => {
    const parts = cardParts(lessonCard);
    expect(parts.map((p) => [p.heading, p.look])).toEqual([
      ['Remember', 'formula'],
      ['Key points', 'plain'],
      ['Example', 'plain'],
      ['Watch out', 'warning'],
    ]);
    expect(parts[0]?.md).toBe('$${A = \\pi r^2}$$');
    expect(isStyledCard(parts)).toBe(true);
  });

  it("draws a recap card's Key formulas as the box and its topic lines plain", () => {
    expect(cardParts(recapCard).map((p) => [p.heading, p.look])).toEqual([
      ['Remember', 'plain'],
      ['Key formulas', 'formula'],
      ['Watch out', 'warning'],
    ]);
  });

  it('leaves old notes and other headings plain, and puts a plain heading back', () => {
    const parts = cardParts('Intro text.\n\n### Small\n\n## Steps\nOne.');
    expect(parts.map((p) => p.look)).toEqual(['plain', 'plain']);
    expect(isStyledCard(parts)).toBe(false);
    expect(parts[0] && plainMarkdown(parts[0])).toBe('Intro text.\n\n### Small');
    expect(parts[1] && plainMarkdown(parts[1])).toBe('## Steps\n\nOne.');
    expect(cardParts('')).toEqual([]);
  });

  it('never cuts inside a code fence and keeps markup as text to be escaped later', () => {
    const parts = cardParts('## Watch out\n```\n## Remember\n```\n<script>x</script>');
    expect(parts).toHaveLength(1);
    expect(parts[0]?.look).toBe('warning');
    expect(parts[0]?.md).toContain('<script>x</script>');
  });

  it('matches only the exact headings, with Windows line ends too', () => {
    const parts = cardParts('## Watch Out\r\nA.\r\n## Watch out ##\r\nB.');
    expect(parts.map((p) => [p.heading, p.look])).toEqual([
      ['Watch Out', 'plain'],
      ['Watch out', 'warning'],
    ]);
  });
});
