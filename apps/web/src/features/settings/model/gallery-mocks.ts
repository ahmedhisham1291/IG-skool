// Invented settings for the gallery.

import type { AdminSettings } from '@ig-skool/shared';

export const mockSettings: AdminSettings = {
  free_period: true,
  features: {
    whatsapp_codes: false,
    attachments: true,
    parent_second_step: false,
    teachers: false,
    parent_invites: false,
    complete_lessons_only: true,
    question_figures: false,
    teacher_mode: true,
    mini_player: true,
    notifications: true,
    weekly_email: true,
  },
  exam_time_limit_s: 1800,
  exam_max_attempts: 2,
  guardian_consent: {
    version: '2026-12-07',
    text: 'I am the parent or legal guardian of this child. I agree that IG-Skool may keep a username, a first name and the learning progress of my child, only to provide the lessons, quizzes and exams, and to show my child’s progress to me.\n\nI can delete my child’s account and data at any time in the app.',
  },
};
