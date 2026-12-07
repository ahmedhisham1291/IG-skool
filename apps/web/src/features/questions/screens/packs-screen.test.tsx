// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import type { SectionOption } from '../model/types';
import { PacksScreen } from './packs-screen';

afterEach(cleanup);

const LESSON = '40000000-0000-4000-8000-000000000021';
const sections: SectionOption[] = [
  {
    id: '40000000-0000-4000-8000-000000000020',
    title: 'Mathematics: Number',
    lessons: [{ id: LESSON, title: 'Fractions' }],
  },
];
const importPack = vi.fn(async () => ({
  ok: true as const,
  data: { lessonId: LESSON, title: 'x' },
}));

const hostile = JSON.stringify({
  format: 'ig-skool/lesson-pack',
  version: 1,
  lesson: { title: '<img src=x onerror=alert(1)>' },
  questions: [
    {
      ref: 'q1',
      type: 'mcq',
      stem_md: '<script>alert(1)</script>',
      options: [
        { id: 'a', text_md: 'javascript:alert(1)' },
        { id: 'b', text_md: '2' },
      ],
      answer_key: { correct: 'b' },
    },
  ],
});

describe('PacksScreen', () => {
  it('shows markup from a pack as text and runs none of it', () => {
    const { container } = render(
      <PacksScreen
        sections={sections}
        importPack={importPack}
        initialFile={{ name: '<b>x</b>.json', text: hostile }}
      />,
    );
    expect(
      screen.getByText(strings.questions.packs.ready('<img src=x onerror=alert(1)>')),
    ).toBeTruthy();
    expect(screen.getByText('<b>x</b>.json')).toBeTruthy();
    expect(container.querySelector('img, script, b')).toBeNull();
    expect(container.querySelector('a[href^="javascript"]')).toBeNull();
  });

  it('lists a problem at its place when a ref is a javascript: url', () => {
    const bad = JSON.stringify({
      ...JSON.parse(hostile),
      questions: [{ ...JSON.parse(hostile).questions[0], ref: 'javascript:alert(1)' }],
    });
    render(
      <PacksScreen
        sections={sections}
        importPack={importPack}
        initialFile={{ name: 'bad.json', text: bad }}
      />,
    );
    expect(screen.getByText('questions[0].ref')).toBeTruthy();
    expect(screen.getByRole('button', { name: strings.questions.packs.import })).toBeTruthy();
  });

  it('links the download only to a lesson the server listed', () => {
    const { container } = render(<PacksScreen sections={sections} importPack={importPack} />);
    expect(container.querySelector('a[download]')).toBeNull();
    fireEvent.change(screen.getByLabelText(strings.questions.packs.lesson), {
      target: { value: LESSON },
    });
    expect(container.querySelector('a[download]')?.getAttribute('href')).toBe(
      `/admin/questions/packs/${LESSON}`,
    );
  });
});
