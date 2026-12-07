import { strings } from '@/strings';
import { groupCode, secondsLeft, shareLeft, spokenCode } from '../model/deviceCode';
import { fieldOfError } from '../model/errors';
import {
  attemptOutcome,
  attemptSubtitle,
  canReview,
  lessonGrade,
  lessonStatus,
  lessonsOf,
  sortSections,
} from '../model/progress';
import { familyRoutes } from '../model/routes';
import {
  SAMPLE_NOW,
  sampleAttempts,
  sampleKids,
  sampleLessons,
  sampleNewKid,
  sampleSections,
} from '../model/samples';
import { addKidSchema, editKidSchema, kidPasswordSchema } from '../model/schemas';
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
  const issuedAt = SAMPLE_NOW.getTime();
  const issued = {
    code: '482913',
    expiresAt: new Date(issuedAt + 600_000).toISOString(),
    issuedAt,
  };

  it('counts down from the server time and never below zero', () => {
    expect(secondsLeft(issued.expiresAt, issuedAt)).toBe(600);
    expect(secondsLeft(issued.expiresAt, issuedAt + 599_500)).toBe(1);
    expect(secondsLeft(issued.expiresAt, issuedAt + 700_000)).toBe(0);
  });

  it('draws the share of the lifetime left', () => {
    expect(shareLeft(issued, issuedAt)).toBe(1);
    expect(shareLeft(issued, issuedAt + 300_000)).toBeCloseTo(0.5);
    expect(shareLeft(issued, issuedAt + 900_000)).toBe(0);
    expect(shareLeft({ ...issued, issuedAt: issuedAt + 700_000 }, issuedAt)).toBe(0);
  });

  it('groups the digits to read and spells them for a screen reader', () => {
    expect(groupCode('482913')).toBe('482 913');
    expect(spokenCode('482913')).toBe('4 8 2 9 1 3');
  });
});

describe('progress words', () => {
  it('orders sections and lessons by position', () => {
    const reversed = [...sampleSections].reverse();
    expect(sortSections(reversed).map((s) => s.section_title)).toEqual([
      'Number',
      'Algebra',
      'Geometry',
    ]);
    const section = sampleLessons[0]?.section_id ?? '';
    expect(lessonsOf([...sampleLessons].reverse(), section)[0]?.lesson_title).toBe(
      'Types of number',
    );
    expect(lessonsOf(sampleLessons, 'other')).toEqual([]);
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

  it('describes attempts and opens only closed ones', () => {
    const [exam, , expired, , open] = sampleAttempts;
    if (!exam || !expired || !open) throw new Error('samples');
    expect(attemptSubtitle(exam)).toMatch(/^Exam, try 1 of 2, 4 Dec, \d\d:10$/);
    expect(attemptOutcome(exam)).toEqual({ kind: 'score', text: '89%' });
    expect(attemptOutcome(expired)).toEqual({ kind: 'expired' });
    expect(attemptOutcome(open)).toEqual({ kind: 'open' });
    expect(canReview(exam)).toBe(true);
    expect(canReview(expired)).toBe(true);
    expect(canReview(open)).toBe(false);
  });
});

describe('forms', () => {
  it('checks a new child against the shared rules, with their names as context', () => {
    const ok = addKidSchema.safeParse({
      firstName: ' Nour ',
      username: 'Nour.H',
      password: 'a sunny walk by the nile',
    });
    expect(ok.success && ok.data).toEqual({
      firstName: 'Nour',
      username: 'nour.h',
      password: 'a sunny walk by the nile',
    });
    const named = addKidSchema.safeParse({
      firstName: 'Nour',
      username: 'star.h',
      password: 'nour is the best kid',
    });
    expect(named.success).toBe(false);
    if (!named.success) {
      expect(named.error.issues[0]?.message).toBe(
        strings.family.form.passwordProblems.contains_first_name,
      );
    }
    expect(addKidSchema.safeParse({ firstName: '1', username: 'n', password: '' }).success).toBe(
      false,
    );
  });

  it('checks a renamed child and a new password', () => {
    expect(editKidSchema.safeParse({ firstName: 'Laila' }).success).toBe(true);
    expect(editKidSchema.safeParse({ firstName: '' }).success).toBe(false);
    const schema = kidPasswordSchema({ username: 'laila.h', firstName: 'Laila' });
    expect(schema.safeParse({ password: 'laila.h forever and ever' }).success).toBe(false);
    expect(schema.safeParse({ password: 'a sunny walk by the nile' }).success).toBe(true);
  });

  it('puts a server refusal under its field', () => {
    expect(fieldOfError(new AppError('username_taken'))).toBe('username');
    expect(fieldOfError(new AppError('password_weak'))).toBe('password');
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
