import { COMPLETION_WATCHED_PCT, MAX_VIDEO_SECONDS } from '@ig-skool/shared';
import { strings } from '@/strings';
import { lessonLine } from '../components/OutlineRows';
import { completionSteps, examStanding } from '../model/lesson';
import { buildOutline, findLesson, findSection, pickNext } from '../model/outline';
import {
  SPEEDS,
  TOKEN_REFRESH_MARGIN_MS,
  needsRefresh,
  nextCaption,
  nextSpeed,
  planSource,
  refreshDelayMs,
  resumePosition,
  stageFor,
  watermarkSpot,
} from '../model/playback';
import { idParam as routeId } from '@/lib/routeParams';
import {
  sampleId,
  sampleLesson,
  sampleLessonRows,
  sampleOutline,
  sampleSectionRows,
  sampleSubjectRows,
} from '../model/samples';
import { changedSince, heartbeatBody, startWatch, tick } from '../model/watch';

const titles = new Map(sampleSectionRows.map((s) => [s.section_id, s.section_title]));

describe('outline', () => {
  it('groups lessons by section in course order', () => {
    const outline = sampleOutline();
    const [maths] = outline.subjects;
    expect(maths?.sections.map((s) => s.title)).toEqual(['Number', 'Algebra', 'Geometry']);
    expect(maths?.sections[0]?.lessons.map((l) => l.title)[0]).toBe('Fractions and decimals');
    expect(outline.lessonCount).toBe(sampleLessonRows.length);
  });

  it('continues the started lesson touched last', () => {
    const next = pickNext(sampleLessonRows, titles, true);
    expect(next).toMatchObject({
      lessonTitle: 'Ratio and proportion',
      sectionTitle: 'Number',
      mode: 'resume',
      positionS: 192,
      progress: 0.4,
    });
  });

  it('starts the first new lesson when none is started', () => {
    const rows = sampleLessonRows.filter((l) => l.status !== 'in_progress');
    expect(pickNext(rows, titles, true)).toMatchObject({
      lessonTitle: 'Upper and lower bounds',
      mode: 'start',
      positionS: 0,
      progress: 0,
    });
  });

  it('has nothing to continue when every lesson is done or lessons are locked', () => {
    const done = sampleLessonRows.map((l) => ({ ...l, status: 'completed' as const }));
    expect(pickNext(done, titles, true)).toBeNull();
    expect(pickNext(sampleLessonRows, titles, false)).toBeNull();
  });

  it('locks every lesson and section when lessons are closed, as the server does', () => {
    const outline = sampleOutline(false);
    const sections = outline.subjects.flatMap((s) => s.sections);
    expect(sections.every((s) => s.locked)).toBe(true);
    expect(sections.flatMap((s) => s.lessons).every((l) => l.state === 'locked')).toBe(true);
  });

  it('maps statuses to states and finds sections and lessons', () => {
    const outline = sampleOutline();
    expect(findLesson(outline, sampleId(100))?.lesson.state).toBe('done');
    expect(findLesson(outline, sampleId(103))?.lesson.state).toBe('in_progress');
    expect(findLesson(outline, sampleId(104))?.lesson.state).toBe('not_started');
    expect(findLesson(outline, sampleId(999))).toBeNull();
    expect(findSection(outline, sampleId(11))?.title).toBe('Algebra');
    expect(findSection(outline, sampleId(999))).toBeNull();
  });

  it('leaves out subjects without sections', () => {
    const outline = buildOutline({
      subjects: [...sampleSubjectRows, { ...sampleSubjectRows[0]!, subject_id: sampleId(2) }],
      sections: sampleSectionRows,
      lessons: sampleLessonRows,
      open: true,
    });
    expect(outline.subjects).toHaveLength(1);
  });
});

describe('lesson rows', () => {
  it('says where each lesson stands', () => {
    const outline = sampleOutline();
    const line = (n: number) => lessonLine(findLesson(outline, sampleId(n))!.lesson);
    expect(line(100)).toBe(strings.learn.lesson.doneWithGrade('92%'));
    expect(line(103)).toBe(strings.learn.lesson.resumeAt('3:12'));
    expect(line(104)).toBe(strings.learn.lesson.notStarted);
    const locked = findLesson(sampleOutline(false), sampleId(100))!.lesson;
    expect(lessonLine(locked)).toBe(strings.learn.lockedLesson);
  });
});

describe('playback', () => {
  const now = Date.parse('2026-12-07T10:00:00Z');
  const in2h = new Date(now + 2 * 3600_000).toISOString();

  it('renews the tokens ten minutes before they expire', () => {
    expect(refreshDelayMs(in2h, now)).toBe(2 * 3600_000 - TOKEN_REFRESH_MARGIN_MS);
    expect(needsRefresh(in2h, now)).toBe(false);
    expect(needsRefresh(in2h, now + 2 * 3600_000 - TOKEN_REFRESH_MARGIN_MS)).toBe(true);
    expect(refreshDelayMs(new Date(now - 1000).toISOString(), now)).toBe(0);
    expect(refreshDelayMs('not a date', now)).toBe(0);
  });

  it('resumes a little before the saved point, but not at the very start or end', () => {
    expect(resumePosition(0, 520)).toBe(0);
    expect(resumePosition(4, 520)).toBe(0);
    expect(resumePosition(192, 520)).toBe(189);
    expect(resumePosition(515, 520)).toBe(0);
    expect(resumePosition(192, null)).toBe(189);
  });

  it('plans the first source to resume paused, and a renewed one to carry on', () => {
    const base = { lastPositionS: 192, durationS: 520, currentTime: 300, playing: true };
    expect(planSource({ ...base, first: true })).toEqual({ seekTo: 189, play: false });
    expect(planSource({ ...base, first: false })).toEqual({ seekTo: 300, play: true });
    expect(planSource({ ...base, first: false, playing: false })).toEqual({
      seekTo: 300,
      play: false,
    });
  });

  it('cycles speeds up to twice and back', () => {
    const seen = [1];
    for (let i = 0; i < SPEEDS.length; i += 1) seen.push(nextSpeed(seen[seen.length - 1]!));
    expect(seen).toEqual([1, 1.25, 1.5, 2, 0.75, 1]);
    expect(Math.max(...SPEEDS)).toBe(2);
    expect(nextSpeed(3)).toBe(1);
  });

  it('cycles captions through each track and off', () => {
    expect(nextCaption(0, null)).toBeNull();
    expect(nextCaption(2, null)).toBe(0);
    expect(nextCaption(2, 0)).toBe(1);
    expect(nextCaption(2, 1)).toBeNull();
  });

  it('moves the username to a new spot on every step, inside the frame', () => {
    for (let step = 0; step < 12; step += 1) {
      const a = watermarkSpot(step);
      const b = watermarkSpot(step + 1);
      expect(a).not.toEqual(b);
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.x).toBeLessThan(0.75);
      expect(a.y).toBeLessThan(0.7);
    }
    expect(watermarkSpot(-1)).toEqual(watermarkSpot(5));
  });

  it('turns the full screen stage a quarter on a portrait window', () => {
    expect(stageFor(390, 844)).toEqual({
      width: 844,
      height: 390,
      left: -227,
      top: 227,
      rotate: '90deg',
    });
    expect(stageFor(844, 390).rotate).toBe('0deg');
  });
});

describe('watched coverage', () => {
  it('counts forward playback as ranges and ignores seeks and paused jumps', () => {
    let s = startWatch();
    s = tick(s, 10, 0, true);
    s = tick(s, 11, 1000, true);
    s = tick(s, 12, 2000, true);
    expect(s.ranges).toEqual([[10, 12]]);
    s = tick(s, 80, 3000, true);
    s = tick(s, 81, 4000, true);
    expect(s.ranges).toEqual([
      [10, 12],
      [80, 81],
    ]);
    s = tick(s, 70, 5000, true);
    s = tick(s, 90, 60_000, false);
    expect(s.ranges).toEqual([
      [10, 12],
      [80, 81],
    ]);
  });

  it('adds nothing for a part watched again', () => {
    let s = startWatch();
    for (let round = 0; round < 3; round++) {
      s = tick(s, 0, round * 10_000, false);
      for (let t = 1; t <= 5; t++) s = tick(s, t, round * 10_000 + t * 1000, true);
    }
    expect(s.ranges).toEqual([[0, 5]]);
  });

  it('counts at most twice real time', () => {
    let s = startWatch();
    s = tick(s, 0, 0, true);
    s = tick(s, 2, 1000, true);
    expect(s.ranges).toEqual([[0, 2]]);
    s = tick(s, 6, 2000, true);
    expect(s.ranges).toEqual([[0, 2]]);
  });

  it('sends whole seconds within the video and only when something changed', () => {
    const state = {
      ranges: [
        [0.4, 10.6],
        [500.2, 600.7],
      ] as [number, number][],
      lastPositionS: null,
      lastAtMs: null,
    };
    const body = heartbeatBody(sampleLesson.id, state, 530.4, 520);
    expect(body).toEqual({
      lesson_id: sampleLesson.id,
      ranges: [
        [0, 11],
        [500, 520],
      ],
      position_s: 520,
    });
    const noLength = heartbeatBody(sampleLesson.id, { ...state, ranges: [[0, 1e9]] }, 12.9, null);
    expect(noLength.ranges).toEqual([[0, MAX_VIDEO_SECONDS]]);
    expect(noLength.position_s).toBe(12);
    expect(changedSince(null, { ...body, ranges: [], position_s: 0 })).toBe(false);
    expect(changedSince(null, body)).toBe(true);
    expect(changedSince(body, { ...body })).toBe(false);
    expect(changedSince(body, { ...body, position_s: 3 })).toBe(true);
    expect(changedSince(body, { ...body, ranges: [[0, 12]] })).toBe(true);
  });
});

describe('completion and exam', () => {
  it('lists the steps left and skips parts the lesson does not have', () => {
    expect(completionSteps(sampleLesson, { bestExamPct: null })).toEqual({
      completed: false,
      video: { done: false, watchedPct: 40 },
      exam: { done: false },
    });
    const watched = { ...sampleLesson, watchedPct: COMPLETION_WATCHED_PCT };
    expect(completionSteps(watched, { bestExamPct: 70 })).toMatchObject({
      video: { done: true },
      exam: { done: true },
    });
    const bare = { ...sampleLesson, video: null, exam: null, completedAt: '2026-12-01T00:00:00Z' };
    expect(completionSteps(bare, null)).toEqual({ completed: true, video: null, exam: null });
  });

  it('counts the exam attempts left', () => {
    const exam = sampleLesson.exam!;
    expect(examStanding(exam, { examAttemptsUsed: 1 })).toEqual({
      left: 1,
      max: 2,
      canStart: true,
    });
    expect(examStanding(exam, { examAttemptsUsed: 2 }).canStart).toBe(false);
    expect(examStanding({ ...exam, maxAttempts: null }, null)).toEqual({
      left: null,
      max: null,
      canStart: true,
    });
  });
});

describe('routes', () => {
  it('accepts only well-formed ids', () => {
    expect(routeId(sampleId(1).toUpperCase())).toBe(sampleId(1));
    expect(routeId([sampleId(2)])).toBe(sampleId(2));
    expect(routeId('../etc')).toBeNull();
    expect(routeId(undefined)).toBeNull();
  });
});
