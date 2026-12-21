// @vitest-environment jsdom
// A revision card in the panel's preview (docs/adr/0112): Remember in a formula box, Watch out as
// a warning card, by the one rule of packages/shared; markup in the notes stays text.
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { strings } from '@/strings';
import { mockCardLesson, mockRecapCardLesson } from '../model/gallery-mocks';
import { LessonPreviewScreen } from '../screens/lesson-preview-screen';
import { NotesPreview } from './notes-preview';

afterEach(cleanup);

/** The card's notes have no pictures: nothing is signed. */
const noPictures = () => Promise.resolve({ ok: true as const, data: [] });

const t = strings.content.editor;
const card = [
  '## Remember',
  '$${A = \\pi r^2}$$',
  '## Key points',
  '- one',
  '## Watch out',
  'Never square the diameter. <img src=x onerror=alert(1)>',
].join('\n');

describe('NotesPreview', () => {
  it('draws the formula box and the warning card with their names', () => {
    const { container } = render(<NotesPreview source={card} kind="lesson" links={new Map()} />);
    expect(screen.getByRole('region', { name: t.formulaBox('Remember') })).toBeTruthy();
    const warning = screen.getByRole('region', { name: t.watchOut });
    expect(warning.textContent).toContain('Never square the diameter.');
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Key points' })).toBeTruthy();
  });

  it('leaves other notes as they were', () => {
    const { container } = render(
      <NotesPreview source={'## Steps\n\nAdd.'} kind="lesson" links={new Map()} />,
    );
    expect(container.querySelector('[data-card-part]')).toBeNull();
  });

  it("draws a recap's Remember plain, also with no Key formulas (D-31)", () => {
    render(<NotesPreview source={mockRecapCardLesson.notesMd} kind="recap" links={new Map()} />);
    expect(screen.queryByRole('region', { name: t.formulaBox('Remember') })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Remember' })).toBeTruthy();
    expect(screen.getByRole('region', { name: t.watchOut })).toBeTruthy();
  });

  it("the student preview passes the lesson's kind to the card", () => {
    const { unmount } = render(
      <LessonPreviewScreen lesson={mockRecapCardLesson} signPictures={noPictures} />,
    );
    expect(screen.getByRole('region', { name: t.watchOut })).toBeTruthy();
    expect(screen.queryByRole('region', { name: t.formulaBox('Remember') })).toBeNull();
    unmount();
    render(<LessonPreviewScreen lesson={mockCardLesson} signPictures={noPictures} />);
    expect(screen.getByRole('region', { name: t.formulaBox('Remember') })).toBeTruthy();
  });
});
