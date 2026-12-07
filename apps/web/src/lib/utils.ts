import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** The separator of a path such as a subject and its section (docs/DESIGN.md, "Words"). */
export const PATH_SEPARATOR = ' › ';

/** "Mathematics › Mensuration": the parts of a path, outermost first. */
export function pathText(...parts: string[]): string {
  return parts.filter((p) => p !== '').join(PATH_SEPARATOR);
}
