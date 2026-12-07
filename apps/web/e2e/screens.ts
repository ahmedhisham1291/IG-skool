// The pictures the `screenshots` script takes. A later work item adds its page here: one line
// with a file name and a path (usually a gallery screen with mock data, /gallery/<id>).
//
// `main` pictures are committed under docs/screenshots/web (keep them few and small); `states`
// go to test-results/screenshots and are uploaded by CI as an artifact.

export interface Shot {
  name: string;
  path: string;
  viewport?: { width: number; height: number };
  fullPage?: boolean;
}

const phone = { width: 390, height: 844 };

export const main: Shot[] = [
  { name: '01-sign-in', path: '/gallery/sign-in' },
  { name: '02-sign-in-phone', path: '/gallery/sign-in', viewport: phone },
  { name: '03-second-step', path: '/gallery/verify-totp' },
  { name: '04-add-authenticator', path: '/gallery/setup-totp' },
  { name: '05-set-password', path: '/gallery/set-password' },
  { name: '06-panel-admin', path: '/gallery/panel-admin' },
  { name: '07-panel-table', path: '/gallery/panel-table' },
  { name: '08-panel-teacher-phone', path: '/gallery/panel-teacher', viewport: phone },
  { name: '09-idle-warning', path: '/gallery/idle-warning' },
  { name: '10-components', path: '/gallery#fields', fullPage: false },
  { name: '11-content-subjects', path: '/gallery/content-subjects' },
  { name: '12-content-subject', path: '/gallery/content-subject' },
  { name: '13-lesson-editor', path: '/gallery/content-lesson' },
  { name: '14-lesson-preview', path: '/gallery/content-preview' },
  { name: '11-question-bank', path: '/gallery/questions-bank' },
  { name: '12-question-editor', path: '/gallery/question-editor', fullPage: true },
  { name: '13-question-numeric', path: '/gallery/question-editor-numeric', fullPage: true },
  { name: '14-quizzes-and-exams', path: '/gallery/assessments' },
  { name: '15-exam-builder', path: '/gallery/assessment-builder', fullPage: true },
  { name: '16-lesson-packs', path: '/gallery/packs' },
];

export const states: Shot[] = [
  { name: 'sign-in-failed', path: '/gallery/sign-in-failed' },
  { name: 'sign-in-idle', path: '/gallery/sign-in-idle' },
  { name: 'verify-whatsapp', path: '/gallery/verify-whatsapp' },
  { name: 'verify-wrong', path: '/gallery/verify-wrong' },
  { name: 'setup-choose', path: '/gallery/setup-choose' },
  { name: 'setup-phone', path: '/gallery/setup-phone' },
  { name: 'setup-phone-code', path: '/gallery/setup-phone-code' },
  { name: 'panel-loading', path: '/gallery/panel-loading' },
  { name: 'panel-error', path: '/gallery/panel-error' },
  { name: 'questions-bank-empty', path: '/gallery/questions-bank-empty' },
  { name: 'questions-bank-loading', path: '/gallery/questions-bank-loading' },
  { name: 'question-editor-errors', path: '/gallery/question-editor-errors', fullPage: true },
  { name: 'question-editor-phone', path: '/gallery/question-editor', viewport: phone },
  { name: 'packs-problems', path: '/gallery/packs-problems' },
  { name: 'gallery-full', path: '/gallery', fullPage: true },
  { name: 'content-empty', path: '/gallery/content-empty' },
  { name: 'content-loading', path: '/gallery/content-loading' },
  {
    name: 'content-lesson-phone',
    path: '/gallery/content-lesson',
    viewport: phone,
    fullPage: true,
  },
];
