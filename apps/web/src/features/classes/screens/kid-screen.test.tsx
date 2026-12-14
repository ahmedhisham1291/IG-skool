// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { strings } from '@/strings';
import { mockKidDetail } from '../model/gallery-mocks';
import type { KidDetail } from '../model/types';
import { KidScreen } from './kid-screen';

// A teacher's page for one kid shows a unit test's lock from the server's columns, as the phone
// does (adr 0078), instead of reading "Not started" while the kid cannot start it.
afterEach(cleanup);

const k = strings.classes.kid;
const [taken, locked] = mockKidDetail.unitTests as [
  KidDetail['unitTests'][number],
  KidDetail['unitTests'][number],
];

function unitTable() {
  return screen.getByRole('table', { name: k.unitTestsCaption });
}

describe('KidScreen unit tests', () => {
  it('says a locked test is locked, with the lessons done', () => {
    render(<KidScreen detail={mockKidDetail} />);
    const table = unitTable();
    expect(within(table).getByText(k.unitLocked(1, 3))).toBeTruthy();
    expect(within(table).queryByText(k.unitStatus.not_started)).toBeNull();
    expect(within(table).getByText(k.unitStatus.done)).toBeTruthy();
  });

  it('keeps an open attempt in progress and the grade of a test locked again', () => {
    const detail: KidDetail = {
      ...mockKidDetail,
      unitTests: [
        { ...taken, locked: true, lessons_done: 2, lessons_total: 3 },
        { ...locked, status: 'in_progress', attempts_used: 1 },
      ],
    };
    render(<KidScreen detail={detail} />);
    const table = unitTable();
    expect(within(table).getByText(k.unitLocked(2, 3))).toBeTruthy();
    expect(within(table).getByText(k.unitStatus.in_progress)).toBeTruthy();
    expect(within(table).getByText('68%')).toBeTruthy();
  });
});
