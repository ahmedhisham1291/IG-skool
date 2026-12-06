// Violations: reaches into another feature's api/, and calls fetch in a screen.
import { listLessons } from '@/features/home/api/lessons';

export async function LessonScreen() {
  await fetch('https://example.invalid');
  return listLessons;
}
