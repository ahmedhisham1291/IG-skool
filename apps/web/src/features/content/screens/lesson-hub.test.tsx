// @vitest-environment jsdom
// The lesson page as a hub: its sections as links, Files only for those who may manage files,
// and the Lab section's three states.
import { cleanup, render, screen, within } from '@testing-library/react';
import type * as React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import { mockLesson } from '../model/gallery-mocks';
import { LESSON_SECTIONS, lessonSections } from '../model/lesson-hub';
import { contentPaths } from '../model/paths';
import { LessonHubScreen } from './lesson-hub-screen';
import { LessonLabPanel } from './lesson-lab-panel';

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: React.ComponentProps<'a'>) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

afterEach(cleanup);

const t = strings.content.hub;
const ID = mockLesson.id;

describe('lessonSections', () => {
  it('lists every section in order, with Files only when files are allowed', () => {
    expect(lessonSections({ files: true, exam: true })).toEqual([...LESSON_SECTIONS]);
    expect(lessonSections({ files: false, exam: true })).toEqual([
      'overview',
      'video',
      'quiz',
      'exam',
      'lab',
    ]);
  });

  // docs/adr/0112: a one-topic lesson has a quiz and no exam; one made before stays reachable.
  it('shows Exam only for a lesson that still has an exam', () => {
    expect(lessonSections({ files: true, exam: false })).toEqual([
      'overview',
      'video',
      'quiz',
      'lab',
      'files',
    ]);
  });

  it('gives each section its own address under the lesson', () => {
    expect(contentPaths.lessonSection(ID, 'overview')).toBe(contentPaths.lesson(ID));
    expect(contentPaths.lessonSection(ID, 'quiz')).toBe(`${contentPaths.lesson(ID)}/quiz`);
    expect(contentPaths.lessonSection(ID, 'files')).toBe(`${contentPaths.lesson(ID)}/files`);
  });
});

describe('LessonHubScreen', () => {
  it('shows the lesson, its sections with the current one marked, and the section panel', () => {
    render(
      <LessonHubScreen lesson={mockLesson} current="exam" files exam>
        <p>Exam panel</p>
      </LessonHubScreen>,
    );
    expect(screen.getByRole('heading', { level: 1, name: mockLesson.title })).toBeTruthy();
    const nav = screen.getByRole('navigation', { name: t.tabsLabel });
    const links = within(nav).getAllByRole('link');
    expect(links.map((l) => l.textContent)).toEqual(LESSON_SECTIONS.map((s) => t.tabs[s]));
    const exam = within(nav).getByRole('link', { name: t.tabs.exam });
    expect(exam.getAttribute('aria-current')).toBe('page');
    expect(exam.getAttribute('href')).toBe(contentPaths.lessonSection(ID, 'exam'));
    expect(within(screen.getByRole('region', { name: t.tabs.exam })).getByText('Exam panel'));
  });

  it('hides Files for a role that cannot manage them', () => {
    render(
      <LessonHubScreen lesson={mockLesson} current="quiz" files={false} exam={false}>
        <p>Quiz panel</p>
      </LessonHubScreen>,
    );
    const nav = screen.getByRole('navigation', { name: t.tabsLabel });
    expect(within(nav).queryByRole('link', { name: t.tabs.files })).toBeNull();
    expect(within(nav).queryByRole('link', { name: t.tabs.exam })).toBeNull();
  });
});

describe('LessonLabPanel', () => {
  it('runs a bundled lab in its sandboxed frame', () => {
    render(<LessonLabPanel lesson={mockLesson} />);
    const frame = screen.getByTitle(strings.content.preview.labFrame(mockLesson.labSlug ?? ''));
    expect(frame.getAttribute('sandbox')).toBe('allow-scripts');
    expect(frame.getAttribute('src')).toBe(contentPaths.lab(mockLesson.labSlug ?? ''));
  });

  it('leads to the overview when the lesson has no lab', () => {
    render(<LessonLabPanel lesson={{ id: ID, labSlug: null }} />);
    expect(screen.getByRole('heading', { name: t.lab.emptyTitle })).toBeTruthy();
    expect(screen.getByRole('link', { name: t.lab.choose }).getAttribute('href')).toBe(
      contentPaths.lesson(ID),
    );
  });

  it('says so when the chosen lab is not bundled, and shows no frame', () => {
    render(<LessonLabPanel lesson={{ id: ID, labSlug: 'y8-9-9-retired-lab' }} />);
    expect(screen.getByText(t.lab.missing('y8-9-9-retired-lab'))).toBeTruthy();
    expect(document.querySelector('iframe')).toBeNull();
  });
});
