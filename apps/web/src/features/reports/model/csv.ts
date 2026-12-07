// The reports as CSV files. Cells are escaped against formula injection by src/lib/csv.ts.
import { toCsv } from '@/lib/csv';
import { strings } from '@/strings';
import type { CsvReport, Usage } from './types';

const t = strings.reports.usage;

/** The usage page: the summary figures, a blank line, then one row per section. */
function usageCsv(usage: Usage): string {
  const s = usage.summary;
  const c = t.csv;
  return toCsv([
    [c.figure, c.value],
    [c.kidsTotal, s.kidsTotal],
    [c.active7, s.active7d],
    [c.active30, s.active30d],
    [c.completed, s.lessonsCompleted],
    [c.completed30, s.lessonsCompleted30d],
    [c.grade, s.avgExamPct],
    [],
    [c.subject, c.section, t.lessons, t.started, t.completedCol, t.gradeCol],
    ...usage.sections.map((r) => [
      r.subjectTitle,
      r.sectionTitle,
      r.lessonsLive,
      r.kidsStarted,
      r.lessonsCompleted,
      r.avgExamPct,
    ]),
  ]);
}

/** The questions most often answered wrong. Stems stay as written (Markdown with LaTeX). */
function questionsCsv(usage: Usage): string {
  const c = t.csv;
  return toCsv([
    [c.questionId, t.question, c.type, t.usedIn, t.answersCol, t.wrongCol, t.wrongPctCol],
    ...usage.misses.map((m) => [
      m.questionId,
      m.stemMd,
      m.type,
      m.whereUsed,
      m.answers,
      m.wrong,
      m.wrongPct,
    ]),
  ]);
}

export function reportCsv(report: CsvReport, usage: Usage): string {
  return report === 'usage' ? usageCsv(usage) : questionsCsv(usage);
}

export function reportFileBase(report: CsvReport): string {
  return report === 'usage' ? 'usage by section' : 'questions answered wrong';
}
