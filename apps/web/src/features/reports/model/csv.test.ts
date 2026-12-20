import { describe, expect, it } from 'vitest';

import { csvFileName } from '@/lib/csv';
import { reportCsv, reportFileBase } from './csv';
import type { Usage } from './types';

const usage: Usage = {
  summary: {
    kidsTotal: 10,
    active7d: 4,
    active30d: 8,
    lessonsCompleted: 20,
    lessonsCompleted30d: 5,
    avgExamPct: 71.5,
  },
  sections: [
    {
      sectionId: 's1',
      subjectTitle: 'Mathematics',
      sectionTitle: '=HYPERLINK("x")',
      lessonsLive: 3,
      kidsStarted: 4,
      lessonsCompleted: 6,
      avgExamPct: null,
    },
  ],
  misses: [
    {
      questionId: 'q1',
      stemMd: '-1 + $x$, "quoted"',
      type: 'numeric',
      whereUsed: 'Angles (exam)',
      answers: 10,
      wrong: 7,
      wrongPct: 70,
    },
  ],
};

describe('report CSV', () => {
  it('writes the usage summary and the sections, with formulas neutralised', () => {
    const lines = reportCsv('usage', usage).replace('﻿', '').split('\r\n');
    expect(lines[1]).toBe('Students,10');
    // The figures are the unit tests' since #300 (docs/adr/0112), and the labels say so.
    expect(lines[6]).toBe('"Average unit test grade, %",71.5');
    expect(lines[7]).toBe('');
    expect(lines[8]).toBe(
      'Subject,Section,Live lessons,Students started,Completed,Average unit test grade',
    );
    expect(lines[9]).toBe(`Mathematics,"'=HYPERLINK(""x"")",3,4,6,`);
  });

  it('writes the questions most often answered wrong', () => {
    const lines = reportCsv('questions', usage).replace('﻿', '').split('\r\n');
    expect(lines[0]).toBe('Question id,Question,Type,Used in,Answers,Wrong,"Wrong, %"');
    expect(lines[1]).toBe(`q1,"'-1 + $x$, ""quoted""",numeric,Angles (exam),10,7,70`);
  });

  it('names the files safely', () => {
    const now = new Date('2026-12-07T10:00:00Z');
    expect(csvFileName(reportFileBase('questions'), now)).toBe(
      'questions-answered-wrong-2026-12-07.csv',
    );
  });
});
