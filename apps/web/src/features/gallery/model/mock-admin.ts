// Invented people, usage, audit entries, settings and video rows for the gallery screens of W19
// and the video panel. No real people.

import type { AdminSettings, LessonVideoRow } from '@ig-skool/shared';

import type { PeopleState, Person, PersonDetail } from '@/features/people';
import type { AdminAttachmentsPage } from '@/features/attachments';
import type { AuditEntry, Usage } from '@/features/reports';

const uid = (n: number) => `5${String(n).padStart(7, '0')}-0000-4000-8000-000000000000`;
export const MOCK_ADMIN_ID = uid(1);
export const MOCK_LESSON_ID = '40000020-0000-4000-8000-000000000000';

function person(n: number, fields: Partial<Person> & Pick<Person, 'role' | 'displayName'>): Person {
  return {
    id: uid(n),
    username: null,
    parentId: null,
    parentName: null,
    deactivatedAt: null,
    createdAt: '2026-09-14T08:30:00Z',
    email: null,
    lastSignInAt: '2026-12-06T17:42:00Z',
    invitePending: false,
    secondSteps: [],
    kidCount: 0,
    ...fields,
  };
}

const parent = person(10, {
  role: 'parent',
  displayName: 'Hana Mostafa',
  email: 'hana.mostafa@family.example',
  secondSteps: ['phone'],
  kidCount: 2,
});
const omar = person(11, {
  role: 'kid',
  displayName: 'Omar',
  username: 'omar.m',
  parentId: parent.id,
  parentName: parent.displayName,
  lastSignInAt: '2026-12-07T06:10:00Z',
});
const laila = person(12, {
  role: 'kid',
  displayName: 'Laila',
  username: 'laila_m',
  parentId: parent.id,
  parentName: parent.displayName,
  lastSignInAt: '2026-11-29T15:05:00Z',
});
const teacher = person(13, {
  role: 'teacher',
  displayName: 'Youssef Nabil',
  email: 'youssef@school.example',
  invitePending: true,
  lastSignInAt: null,
  createdAt: '2026-12-05T10:00:00Z',
});

export const mockPeople: Person[] = [
  person(1, {
    role: 'admin',
    displayName: 'Mona Adel',
    email: 'mona@school.example',
    secondSteps: ['totp'],
  }),
  person(14, {
    role: 'teacher',
    displayName: 'Karim Fawzy',
    email: 'karim@school.example',
    secondSteps: ['totp', 'phone'],
  }),
  parent,
  laila,
  person(15, {
    role: 'editor',
    displayName: 'Nour Samir',
    email: 'nour@school.example',
    secondSteps: ['totp'],
  }),
  omar,
  person(16, {
    role: 'parent',
    displayName: 'Tarek Hassan',
    email: 'tarek.h@family.example',
    secondSteps: ['phone'],
    deactivatedAt: '2026-11-30T09:00:00Z',
    kidCount: 1,
  }),
  teacher,
];

export const mockPeopleState: PeopleState = {
  kind: 'ready',
  page: { rows: mockPeople, total: mockPeople.length },
};

export const mockKidDetail: PersonDetail = {
  person: omar,
  family: { parent, kids: [omar, laila] },
};

export const mockTeacherDetail: PersonDetail = { person: teacher, family: null };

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

export const mockSettings: AdminSettings = {
  free_period: true,
  exam_time_limit_s: 1200,
  exam_max_attempts: 2,
  guardian_consent: {
    version: '2026-12-07',
    text: 'I am the parent or legal guardian of this child. I agree that IG Skool may keep a username, a first name and the learning progress of my child, only to provide the lessons, quizzes and exams, and to show my child’s progress to me and to their teachers.\n\nI can delete my child’s account and data at any time in the app.',
  },
};

const row = (fields: Partial<LessonVideoRow>): LessonVideoRow => ({
  lesson_id: MOCK_LESSON_ID,
  status: 'ready',
  duration_s: 754,
  mux_playback_id: 'mock-playback',
  error_message: null,
  next_status: null,
  next_error_message: null,
  text_tracks: [],
  updated_at: '2026-12-06T16:10:00Z',
  ...fields,
});

export const mockVideoReady = row({
  text_tracks: [
    {
      id: 'track1',
      language_code: 'en',
      name: 'English',
      closed_captions: false,
      status: 'ready',
      storage_path: `${MOCK_LESSON_ID}/area-of-a-circle.vtt`,
    },
  ],
});

export const mockAdminAttachments: AdminAttachmentsPage = {
  filters: { lesson: null, class: null, kid: null },
  more: false,
  lessons: [
    { id: uid(80), label: 'Number › Ratio and proportion' },
    { id: uid(81), label: 'Mensuration › Area of a circle' },
  ],
  classes: [
    { id: uid(82), label: 'Year 10 Blue' },
    { id: uid(83), label: 'Year 11 Gold' },
  ],
  kids: [
    { id: uid(84), label: 'Omar' },
    { id: uid(85), label: 'Salma' },
  ],
  rows: [
    {
      id: uid(86),
      kind: 'file',
      name: 'ratio-worksheet.pdf',
      sizeBytes: 1_240_000,
      lesson: 'Number › Ratio and proportion',
      forWhom: { kind: 'class', name: 'Year 10 Blue' },
      author: 'Mona Adel',
      createdAt: '2026-12-06T16:20:00Z',
    },
    {
      id: uid(87),
      kind: 'link',
      name: 'https://example.org/circles-practice',
      sizeBytes: null,
      lesson: 'Mensuration › Area of a circle',
      forWhom: { kind: 'kid', name: 'Omar' },
      author: 'Mona Adel',
      createdAt: '2026-12-05T09:05:00Z',
    },
    {
      id: uid(88),
      kind: 'file',
      name: 'circle-diagram.png',
      sizeBytes: 320_000,
      lesson: 'Mensuration › Area of a circle',
      forWhom: { kind: 'everyone' },
      author: 'Karim Fathy',
      createdAt: '2026-12-03T11:40:00Z',
    },
  ],
};
