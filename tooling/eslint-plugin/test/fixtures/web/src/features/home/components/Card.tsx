// Clean: a component uses its own model and the UI kit.
import { formatGrade } from '../model/grade';
import { Button } from '@/ui/button';

export function Card() {
  return [formatGrade, Button];
}
