import { strings } from '@/strings';
import { secondsLeft, shareLeft, spokenCode, toIssuedCode } from '../model/deviceCode';
import { consentParagraphs, isConsentOutdated } from '../model/consent';
import { fieldOfError } from '../model/errors';
import { chapterPlace, lessonGrade, lessonStatus, lessonsOf } from '../model/progress';
import { familyRoutes } from '../model/routes';
import {
  SAMPLE_NOW,
  sampleKids,
  sampleLessons,
  sampleNewKid,
  sampleSections,
} from '../model/samples';
import { addKidSchema, editKidSchema } from '../model/schemas';
import { activityLabel, familyTotals, kidName } from '../model/summary';
import { AppError } from '@ig-skool/shared';

const words = strings.family;

describe('family summary', () => {
  it('adds up lessons and averages the grades that exist', () => {
    expect(familyTotals(sampleKids)).toEqual({ kids: 2, lessonsCompleted: 12, averagePct: 79.2 });
    expect(familyTotals([sampleNewKid]).averagePct).toBeNull();
    expect(familyTotals([])).toEqual({ kids: 0, lessonsCompleted: 0, averagePct: null });
  });

  it('names a child by first name, or by username without one', () => {
    expect(kidName({ display_name: 'Laila', username: 'laila.h' })).toBe('Laila');
    expect(kidName({ display_name: '  ', username: 'laila.h' })).toBe('laila.h');
    expect(kidName({ display_name: null, username: 'laila.h' })).toBe('laila.h');
  });

  it('says when a child was last active, in local days', () => {
    const now = new Date(2026, 11, 6, 20, 0);
    expect(activityLabel(null, now)).toBe(words.activity.never);
    expect(activityLabel(new Date(2026, 11, 6, 8, 0).toISOString(), now)).toBe(
      words.activity.today,
    );
    expect(activityLabel(new Date(2026, 11, 5, 23, 0).toISOString(), now)).toBe(
      words.activity.yesterday,
    );
    expect(activityLabel(new Date(2026, 11, 2, 9, 0).toISOString(), now)).toBe(
      words.activity.on('2 Dec'),
    );
  });
});

describe('code for a new device', () => {
  // The server's time and the phone's: this phone is an hour ahead.
  const at = { mono: 5_000, wall: SAMPLE_NOW.getTime() };
  const expires_at = new Date(at.wall - 3_600_000 + 600_000).toISOString();
  const issued = toIssuedCode({ code: '48291300', expires_at, expires_in_s: 600 }, at);
  const later = (mono: number, wall = mono) => ({ mono: at.mono + mono, wall: at.wall + wall });

  it('counts down from its arrival and never below zero', () => {
    expect(secondsLeft(issued, at)).toBe(600);
    expect(secondsLeft(issued, later(599_500))).toBe(1);
    expect(secondsLeft(issued, later(700_000))).toBe(0);
  });

  it('keeps counting when the clock is set back, and when the phone slept', () => {
    expect(secondsLeft(issued, later(60_000, -3_600_000))).toBe(540);
    expect(secondsLeft(issued, later(1_000, 600_000))).toBe(0);
  });

  it('draws the share of the lifetime left', () => {
    expect(shareLeft(issued, at)).toBe(1);
    expect(shareLeft(issued, later(300_000))).toBeCloseTo(0.5);
    expect(shareLeft(issued, later(900_000))).toBe(0);
    expect(shareLeft(toIssuedCode({ code: '48291300', expires_at }, at), at)).toBe(0);
  });

  it('groups the digits to read and spells them for a screen reader', () => {
    expect(spokenCode('482913')).toBe('4 8 2 9 1 3');
  });
});

describe('progress words', () => {
  it('names a chapter with its book, and orders lessons by position', () => {
    const first = sampleSections[0]!;
    expect(chapterPlace({ ...first, book: 'Learner 8', section_position: 101 })).toBe(
      `Learner 8 · Chapter 1: ${first.section_title}`,
    );
    const section = sampleLessons[0]?.section_id ?? '';
    expect(lessonsOf([...sampleLessons].reverse(), section)[0]?.lesson_title).toBe(
      'Types of number',
    );
    expect(lessonsOf(sampleLessons, 'other')).toEqual([]);
  });

  it("lists a lesson of both books in the other book's unit too, with the same row (W181)", () => {
    const first = sampleLessons[0];
    if (!first) throw new Error('samples');
    const other = '00000000-0000-4000-8000-0000000000f9';
    const shown = lessonsOf(sampleLessons, other, [
      { lesson_id: first.lesson_id, section_id: other, position: 0 },
    ]);
    expect(shown).toEqual([first]);
    expect(lessonsOf(sampleLessons, first.section_id, []).filter((l) => l === first)).toHaveLength(
      1,
    );
  });

  it('leaves recap items out of a unit, own or placed, so it agrees with its count (adr 0112)', () => {
    const first = sampleLessons[0];
    if (!first) throw new Error('samples');
    const recap = {
      ...first,
      lesson_id: '00000000-0000-4000-8000-0000000000fa',
      lesson_title: 'Recap: number',
      status: 'not_started' as const,
      kind: 'recap' as const,
    };
    const other = '00000000-0000-4000-8000-0000000000f9';
    const rows = [...sampleLessons, recap];
    expect(lessonsOf(rows, first.section_id)).toEqual(lessonsOf(sampleLessons, first.section_id));
    expect(
      lessonsOf(rows, other, [{ lesson_id: recap.lesson_id, section_id: other, position: 0 }]),
    ).toEqual([]);
  });

  it('describes a lesson and its grade', () => {
    const [done, , , started, fresh] = sampleLessons;
    if (!done || !started || !fresh) throw new Error('samples');
    expect(lessonStatus(done)).toBe(words.lesson.completed('28 Nov'));
    expect(lessonStatus(started)).toBe(words.lesson.watched('40%'));
    expect(lessonStatus(fresh)).toBe(words.lesson.notStarted);
    expect(lessonGrade(done)).toBe('92%');
    expect(lessonGrade(fresh)).toBeUndefined();
  });

  it('grades a lesson by its best quiz: a one-topic lesson has no exam (docs/adr/0112)', () => {
    const [done] = sampleLessons;
    if (!done) throw new Error('samples');
    expect(lessonGrade({ ...done, best_quiz_pct: 80, best_exam_pct: null })).toBe('80%');
    expect(lessonGrade({ ...done, best_quiz_pct: null, best_exam_pct: 90 })).toBeUndefined();
  });
});

describe('forms', () => {
  it('checks a new child against the shared rules, with no password at all', () => {
    const ok = addKidSchema.safeParse({ firstName: ' Nour ', username: 'Nour.H', schoolYear: 8 });
    expect(ok.success && ok.data).toEqual({ firstName: 'Nour', username: 'nour.h', schoolYear: 8 });
    expect(addKidSchema.safeParse({ firstName: '1', username: 'n', schoolYear: 8 }).success).toBe(
      false,
    );
    expect(addKidSchema.safeParse({ firstName: 'Nour', username: 'nour' }).success).toBe(false);
    expect(
      addKidSchema.safeParse({ firstName: 'Nour', username: 'nour', schoolYear: 13 }).success,
    ).toBe(false);
  });

  it('checks a changed child', () => {
    expect(editKidSchema.safeParse({ firstName: 'Laila', schoolYear: 12 }).success).toBe(true);
    expect(editKidSchema.safeParse({ firstName: '', schoolYear: 7 }).success).toBe(false);
    expect(editKidSchema.safeParse({ firstName: 'Laila', schoolYear: 6 }).success).toBe(false);
  });

  it('puts a server refusal under its field', () => {
    expect(fieldOfError(new AppError('username_taken'))).toBe('username');
    expect(fieldOfError(new AppError('password_weak'))).toBeNull();
    expect(fieldOfError(new AppError('conflict'))).toBeNull();
    expect(fieldOfError(new Error('x'))).toBeNull();
  });
});

describe('routes', () => {
  it('builds the child pages under /parent/kids', () => {
    const kid = sampleKids[0]?.kid_id ?? '';
    expect(familyRoutes.kid(kid)).toBe(`/parent/kids/${kid}`);
    expect(familyRoutes.review(kid, 'abc')).toBe(`/parent/kids/${kid}/review/abc`);
    expect(familyRoutes.section(kid, 's')).toBe(`/parent/kids/${kid}/section/s`);
  });
});

describe('guardian consent', () => {
  it('splits the server text into paragraphs on blank lines', () => {
    expect(consentParagraphs('  One\nstill one.\n\n \n Two. \n\n')).toEqual([
      'One\nstill one.',
      'Two.',
    ]);
  });

  it('knows the refusal of a replaced version', () => {
    expect(isConsentOutdated(new AppError('consent_outdated'))).toBe(true);
    expect(isConsentOutdated(new AppError('consent_required'))).toBe(false);
    expect(isConsentOutdated(null)).toBe(false);
  });
});
