// Query keys of the teaching feature, under the teacher's id.
export const teachingKeys = {
  all: ['teaching'] as const,
  classes: (teacherId: string) => ['teaching', teacherId, 'classes'] as const,
  class: (teacherId: string, classId: string) => ['teaching', teacherId, 'class', classId] as const,
  kid: (teacherId: string, kidId: string) => ['teaching', teacherId, 'kid', kidId] as const,
};
