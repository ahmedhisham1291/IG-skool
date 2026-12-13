// Invented usage and audit entries for the gallery. No real people.

import { galleryUid as uid } from '@/ui/gallery/mock-id';
import { type AuditEntry, type Usage } from './types';

export const mockUsage: Usage = {
  summary: {
    kidsTotal: 184,
    active7d: 97,
    active30d: 151,
    lessonsCompleted: 1268,
    lessonsCompleted30d: 412,
    avgExamPct: 72.4,
  },
  sections: [
    ['Number', 12, 162, 540, 78.2],
    ['Algebra', 15, 131, 402, 69.5],
    ['Geometry', 10, 88, 214, 71.0],
    ['Trigonometry', 6, 41, 77, 64.3],
    ['Statistics', 5, 22, 35, null],
  ].map(([title, lessons, started, completed, grade], i) => ({
    sectionId: uid(40 + i),
    subjectTitle: 'Mathematics',
    sectionTitle: String(title),
    lessonsLive: Number(lessons),
    kidsStarted: Number(started),
    lessonsCompleted: Number(completed),
    avgExamPct: grade === null ? null : Number(grade),
  })),
  misses: [
    ['Work out $\\dfrac{3}{4} + \\dfrac{2}{3}$.', 'numeric', 'Fractions (quiz)', 212, 85],
    ['Write $\\sqrt{48}$ in the form $a\\sqrt{b}$.', 'exact', 'Surds (exam)', 140, 77],
    ['Which of these is a prime number?', 'mcq', 'Primes and factors (quiz)', 190, 52],
  ].map(([stem, type, used, answers, wrong], i) => ({
    questionId: uid(50 + i),
    stemMd: String(stem),
    type: String(type),
    whereUsed: String(used),
    answers: Number(answers),
    wrong: Number(wrong),
    wrongPct: Math.round((1000 * Number(wrong)) / Number(answers)) / 10,
  })),
};

const entry = (
  n: number,
  at: string,
  actor: [string | null, string | null],
  action: string,
  entity: string,
  entityId: string | null,
  data: unknown,
): AuditEntry => ({
  id: uid(60 + n),
  createdAt: at,
  actorId: actor[0],
  actorName: actor[1],
  action,
  entity,
  entityId,
  data,
});
const mona: [string, string] = [uid(1), 'Mona Adel'];
const nour: [string, string] = [uid(15), 'Nour Samir'];

export const mockAudit: AuditEntry[] = [
  entry(1, '2026-12-07T09:12:00Z', mona, 'user.deactivate', 'profiles', uid(16), {
    role: 'parent',
  }),
  entry(2, '2026-12-07T08:55:00Z', mona, 'settings.update', 'app_settings', 'consent.guardian', {
    new: { version: '2026-12-07', length: 412 },
    old: { version: '2026-12-01', length: 398 },
  }),
  entry(3, '2026-12-06T16:20:00Z', nour, 'content.update', 'lessons', uid(70), {
    title: 'Area of a circle',
    changed: { status: { old: 'draft', new: 'published' } },
  }),
  entry(4, '2026-12-06T16:02:00Z', nour, 'video.upload_created', 'lesson_videos', uid(70), {
    replacing: false,
  }),
  entry(5, '2026-12-06T11:40:00Z', mona, 'teacher.invite', 'profiles', uid(13), {}),
  entry(6, '2026-12-05T19:31:00Z', [uid(10), 'Hana Mostafa'], 'kid.create', 'profiles', uid(12), {
    consent_text_version: '2026-12-01',
  }),
  entry(7, '2026-12-05T07:00:00Z', [null, null], 'settings.update', 'app_settings', 'free_period', {
    new: true,
    old: false,
  }),
];
