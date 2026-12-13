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
  { name: '15-security', path: '/gallery/security' },
  { name: '10-components', path: '/gallery#fields', fullPage: false },
  { name: '11-content-subjects', path: '/gallery/content-subjects' },
  { name: '12-content-subject', path: '/gallery/content-subject' },
  { name: '13-lesson-editor', path: '/gallery/content-lesson' },
  { name: '14-lesson-preview', path: '/gallery/content-preview' },
  { name: '15-question-bank', path: '/gallery/questions-bank' },
  { name: '16-question-editor', path: '/gallery/question-editor' },
  { name: '17-question-numeric', path: '/gallery/question-editor-numeric' },
  { name: '18-quizzes-and-exams', path: '/gallery/assessments' },
  { name: '19-exam-builder', path: '/gallery/assessment-builder#questions' },
  { name: '20-lesson-packs', path: '/gallery/packs' },
  { name: '21-admin-classes', path: '/gallery/classes-admin' },
  { name: '22-admin-class', path: '/gallery/class-admin' },
  { name: '23-teacher-classes', path: '/gallery/classes-teacher' },
  { name: '24-class-progress', path: '/gallery/class-progress' },
  { name: '25-student-detail', path: '/gallery/kid-detail' },
  { name: '26-attempt-review', path: '/gallery/attempt-review' },
  { name: '27-attachments', path: '/gallery/attachments' },
  { name: '28-add-attachment', path: '/gallery/attachment-add' },
  { name: '29-people', path: '/gallery/people' },
  { name: '30-person-family', path: '/gallery/person-kid' },
  { name: '31-reports-usage', path: '/gallery/reports-usage' },
  { name: '32-audit-log', path: '/gallery/reports-audit' },
  { name: '33-settings', path: '/gallery/settings' },
  { name: '34-video-ready', path: '/gallery/video-ready' },
  { name: '35-video-uploading', path: '/gallery/video-uploading' },
  { name: '36-video-not-set-up', path: '/gallery/video-not-configured' },
  { name: '37-privacy', path: '/privacy' },
  { name: '38-admin-attachments', path: '/gallery/attachments-admin' },
];

export const states: Shot[] = [
  { name: 'sign-in-failed', path: '/gallery/sign-in-failed' },
  { name: 'sign-in-idle', path: '/gallery/sign-in-idle' },
  { name: 'verify-whatsapp', path: '/gallery/verify-whatsapp' },
  { name: 'verify-wrong', path: '/gallery/verify-wrong' },
  { name: 'verify-locked', path: '/gallery/verify-locked' },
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
  { name: 'packs-pictures', path: '/gallery/packs-pictures' },
  { name: 'gallery-full', path: '/gallery', fullPage: true },
  { name: 'content-empty', path: '/gallery/content-empty' },
  { name: 'security-one', path: '/gallery/security-one' },
  { name: 'security-remove', path: '/gallery/security-remove' },
  { name: 'security-phone', path: '/gallery/security', viewport: phone, fullPage: true },
  { name: 'content-loading', path: '/gallery/content-loading' },
  { name: 'classes-teacher-empty', path: '/gallery/classes-teacher-empty' },
  { name: 'class-progress-empty', path: '/gallery/class-progress-empty' },
  { name: 'class-loading', path: '/gallery/class-loading' },
  { name: 'attachments-admin-empty', path: '/gallery/attachments-admin-empty' },
  { name: 'class-not-found', path: '/gallery/class-not-found' },
  { name: 'attachments-empty', path: '/gallery/attachments-empty' },
  { name: 'class-progress-phone', path: '/gallery/class-progress', viewport: phone },
  {
    name: 'content-lesson-phone',
    path: '/gallery/content-lesson',
    viewport: phone,
    fullPage: true,
  },
  { name: 'people-empty', path: '/gallery/people-empty' },
  { name: 'people-loading', path: '/gallery/people-loading' },
  { name: 'person-teacher', path: '/gallery/person-teacher' },
  { name: 'video-none', path: '/gallery/video-none' },
  { name: 'settings-phone', path: '/gallery/settings', viewport: phone, fullPage: true },
  { name: 'terms-phone', path: '/terms', viewport: phone },
];
