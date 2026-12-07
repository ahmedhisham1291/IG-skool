import { describe, expect, it } from 'vitest';
import { activeItem, allNavItems, initials, navFor } from './nav';

const labels = {
  content: 'C',
  questions: 'Q',
  people: 'P',
  reports: 'R',
  settings: 'S',
  classes: 'K',
  attachments: 'A',
};

describe('nav', () => {
  it('keeps only what the role may reach', () => {
    const items = navFor(allNavItems(labels), (href) => href.startsWith('/teacher'));
    expect(items.map((i) => i.href)).toEqual(['/teacher/classes']);
  });

  it('marks the item of the current path, including its sub-pages', () => {
    const items = allNavItems(labels);
    expect(activeItem(items, '/admin/questions/42')?.href).toBe('/admin/questions');
    expect(activeItem(items, '/admin/questionsx')).toBeNull();
  });

  it('makes initials from the name or the email', () => {
    expect(initials('Mona Adel', '')).toBe('MA');
    expect(initials('', 'karim.fawzy@school.example')).toBe('KF');
    expect(initials('', '')).toBe('?');
  });
});
