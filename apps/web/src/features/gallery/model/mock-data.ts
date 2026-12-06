// Invented data for the gallery. No real people.

import { mockQrDataUrl } from './mock-qr';

export const MOCK_IDS = {
  totpFactor: '6f1c1f9e-3b7a-4d61-9a0e-6d1f7a8b2c01',
  phoneFactor: '1a2b3c4d-5e6f-4a1b-8c2d-3e4f5a6b7c8d',
  challenge: 'c0ffee00-1234-4abc-9def-0123456789ab',
} as const;

export const mockTotpEnrolment = {
  factorId: MOCK_IDS.totpFactor,
  challengeId: MOCK_IDS.challenge,
  qrCode: mockQrDataUrl(),
  secret: 'JBSW Y3DP EHPK 3PXP JBSW Y3DP',
};

export const mockPhoneEnrolment = {
  factorId: MOCK_IDS.phoneFactor,
  challengeId: MOCK_IDS.challenge,
  maskedPhone: '+20 ••• ••• 4821',
};

export const mockUsers = {
  admin: { displayName: 'Mona Adel', email: 'mona@school.example', roleLabel: 'Admin' },
  teacher: { displayName: 'Karim Fawzy', email: 'karim@school.example', roleLabel: 'Teacher' },
};

export interface MockQuestion {
  id: string;
  stem: string;
  topic: string;
  type: string;
  marks: number;
  used: number;
}

export const mockQuestions: MockQuestion[] = [
  {
    id: 'q1',
    stem: 'Find the area of a circle of radius 5 cm.',
    topic: 'Mensuration',
    type: 'Numeric',
    marks: 2,
    used: 14,
  },
  {
    id: 'q2',
    stem: 'Simplify 3(x + 4) − 2(x − 1).',
    topic: 'Algebra',
    type: 'Exact',
    marks: 2,
    used: 9,
  },
  {
    id: 'q3',
    stem: 'Which of these numbers is prime?',
    topic: 'Number',
    type: 'Choice',
    marks: 1,
    used: 21,
  },
  {
    id: 'q4',
    stem: 'Write 0.000 452 in standard form.',
    topic: 'Number',
    type: 'Exact',
    marks: 1,
    used: 6,
  },
  {
    id: 'q5',
    stem: 'Solve 2x² − 7x + 3 = 0.',
    topic: 'Algebra',
    type: 'Exact',
    marks: 3,
    used: 11,
  },
  {
    id: 'q6',
    stem: 'Find the gradient of the line through (1, 2) and (4, 11).',
    topic: 'Coordinate geometry',
    type: 'Numeric',
    marks: 2,
    used: 8,
  },
  {
    id: 'q7',
    stem: 'Work out the mean of 4, 7, 9, 12 and 18.',
    topic: 'Statistics',
    type: 'Numeric',
    marks: 1,
    used: 17,
  },
];
