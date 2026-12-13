// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { strings } from '@/strings';
import {
  mockPackPictures,
  mockPackPicturesWithProblems,
  mockPackWithPictureProblems,
  mockValidPack,
} from '../model/gallery-mocks';
import type { SectionOption } from '../model/types';
import { PacksScreen } from './packs-screen';

afterEach(cleanup);

const t = strings.questions.packs;

const LESSON = '40000000-0000-4000-8000-000000000021';
const sections: SectionOption[] = [
  {
    id: '40000000-0000-4000-8000-000000000020',
    title: 'Mathematics: Number',
    lessons: [{ id: LESSON, title: 'Fractions' }],
  },
];
const importPack = vi.fn<
  (form: FormData) => Promise<{ ok: true; data: { lessonId: string; title: string } }>
>(async () => ({ ok: true, data: { lessonId: LESSON, title: 'x' } }));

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

  it('lists the pictures the notes show, with what is missing or wrong', () => {
    render(
      <PacksScreen
        sections={sections}
        importPack={importPack}
        initialFile={{ name: 'pack.json', text: mockPackWithPictureProblems }}
        initialPictures={mockPackPicturesWithProblems}
      />,
    );
    const list = screen.getByRole('list', { name: t.picturesListLabel });
    expect(list.textContent).toContain('circle-radius.png');
    expect(list.textContent).toContain(t.pictureReady);
    expect(list.textContent).toContain(t.pictureWrongType);
    expect(list.textContent).toContain(t.pictureMissing);
  });

  it('does not import while a picture is missing', async () => {
    importPack.mockClear();
    render(
      <PacksScreen
        sections={sections}
        importPack={importPack}
        initialFile={{ name: 'pack.json', text: mockValidPack }}
        initialPictures={mockPackPictures.slice(0, 1)}
      />,
    );
    fireEvent.change(screen.getByLabelText(t.section), { target: { value: sections[0]?.id } });
    fireEvent.click(screen.getByRole('button', { name: t.import }));
    expect(await screen.findByText(t.noPictures)).toBeTruthy();
    expect(importPack).not.toHaveBeenCalled();
  });

  it('sends the pack with the pictures its notes link', async () => {
    importPack.mockClear();
    render(
      <PacksScreen
        sections={sections}
        importPack={importPack}
        initialFile={{ name: 'pack.json', text: mockValidPack }}
        initialPictures={mockPackPictures}
      />,
    );
    fireEvent.change(screen.getByLabelText(t.section), { target: { value: sections[0]?.id } });
    fireEvent.click(screen.getByRole('button', { name: t.import }));
    await waitFor(() => expect(importPack).toHaveBeenCalledTimes(1));
    const form = importPack.mock.calls[0]?.[0] as FormData;
    expect(form.get('sectionId')).toBe(sections[0]?.id);
    expect(form.get('pack')).toBe(mockValidPack);
    expect(form.getAll('pictures').map((f) => (f as File).name)).toEqual([
      'circle-radius.png',
      'sectors-rectangle.png',
    ]);
  });
});
