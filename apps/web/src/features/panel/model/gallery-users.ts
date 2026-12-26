// Invented staff for the gallery. No real people.
import { FEATURE_DEFAULTS } from '@ig-skool/shared';

export const mockUsers = {
  admin: { displayName: 'Mona Adel', email: 'mona@school.example', roleLabel: 'Admin' },
  teacher: { displayName: 'Karim Fawzy', email: 'karim@school.example', roleLabel: 'Teacher' },
};

/** For the gallery's pages about teachers and classes: `feature.teachers` on (docs/adr/0124). */
export const TEACHERS_ON = { ...FEATURE_DEFAULTS, teachers: true };
