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

const recapWithoutFormulas = [
  '## Remember',
  '- Square numbers.',
  '- Cube numbers.',
  '## Watch out',
  'A square is not double.',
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
    const parts = cardParts(lessonCard, 'lesson');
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
    expect(cardParts(recapCard, 'recap').map((p) => [p.heading, p.look])).toEqual([
      ['Remember', 'plain'],
      ['Key formulas', 'formula'],
      ['Watch out', 'warning'],
    ]);
  });

  it("draws a recap card's Remember plain when it has no Key formulas (D-31)", () => {
    expect(cardParts(recapWithoutFormulas, 'recap').map((p) => [p.heading, p.look])).toEqual([
      ['Remember', 'plain'],
      ['Watch out', 'warning'],
    ]);
  });

  it("goes by the lesson's kind, not by the headings it finds", () => {
    expect(cardParts(recapWithoutFormulas, 'lesson')[0]?.look).toBe('formula');
    expect(cardParts(recapCard, 'lesson')[0]?.look).toBe('formula');
  });

  it('keeps a closing # that belongs to the title', () => {
    expect(
      cardParts('## Sharp C#\nA.\n## Watch out #\nB.', 'lesson').map((p) => p.heading),
    ).toEqual(['Sharp C#', 'Watch out']);
  });

  it('keeps the indent of a code block that opens a part', () => {
    const parts = cardParts('## Example\n\n    x = 1\n    y = 2\n', 'lesson');
    expect(parts[0]?.md).toBe('    x = 1\n    y = 2');
  });

  it('closes a fence only with a fence as long, of the same mark', () => {
    const md = '## Example\n````\n```\n## Remember\n```\n~~~\n````\n## Watch out\nB.';
    expect(cardParts(md, 'lesson').map((p) => p.heading)).toEqual(['Example', 'Watch out']);
  });

  it('leaves old notes and other headings plain, and puts a plain heading back', () => {
    const parts = cardParts('Intro text.\n\n### Small\n\n## Steps\nOne.', 'lesson');
    expect(parts.map((p) => p.look)).toEqual(['plain', 'plain']);
    expect(isStyledCard(parts)).toBe(false);
    expect(parts[0] && plainMarkdown(parts[0])).toBe('Intro text.\n\n### Small');
    expect(parts[1] && plainMarkdown(parts[1])).toBe('## Steps\n\nOne.');
    expect(cardParts('', 'recap')).toEqual([]);
  });

  it('never cuts inside a code fence and keeps markup as text to be escaped later', () => {
    const parts = cardParts('## Watch out\n```\n## Remember\n```\n<script>x</script>', 'lesson');
    expect(parts).toHaveLength(1);
    expect(parts[0]?.look).toBe('warning');
    expect(parts[0]?.md).toContain('<script>x</script>');
  });

  it('matches only the exact headings, with Windows line ends too', () => {
    const parts = cardParts('## Watch Out\r\nA.\r\n## Watch out ##\r\nB.', 'lesson');
    expect(parts.map((p) => [p.heading, p.look])).toEqual([
      ['Watch Out', 'plain'],
      ['Watch out', 'warning'],
    ]);
  });
});
