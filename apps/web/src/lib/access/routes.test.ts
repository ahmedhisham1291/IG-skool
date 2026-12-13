import { describe, expect, it } from 'vitest';
import { canReach, classifyPath, homeFor, isStaffRole } from './routes';

describe('routes', () => {
  it('knows the staff roles', () => {
    expect(isStaffRole('editor')).toBe(true);
    expect(isStaffRole('parent')).toBe(false);
    expect(isStaffRole(null)).toBe(false);
  });

  it('does not let a prefix match a longer word', () => {
    expect(canReach('editor', '/administrator')).toBe(true);
    expect(canReach('teacher', '/admin')).toBe(false);
    expect(canReach('teacher', '/teachers-room')).toBe(true);
  });

  it('keeps classes and people to admins', () => {
    expect(canReach('admin', '/admin/classes/42')).toBe(true);
    expect(canReach('editor', '/admin/classes')).toBe(false);
    expect(canReach('teacher', '/admin/classes')).toBe(false);
  });

  it('sends each role home', () => {
    expect(homeFor('admin')).toBe('/admin/content');
    expect(homeFor('editor')).toBe('/admin/content');
    expect(homeFor('teacher')).toBe('/teacher/classes');
  });

  it('classifies paths', () => {
    expect(classifyPath('/sign-in')).toBe('sign-in');
    expect(classifyPath('/sign-in/setup')).toBe('second-step');
    expect(classifyPath('/gallery')).toBe('open');
    expect(classifyPath('/captcha')).toBe('open');
    expect(classifyPath('/privacy')).toBe('open');
    expect(classifyPath('/terms')).toBe('open');
    expect(classifyPath('/privacy/extra')).toBe('panel');
    expect(classifyPath('/admin/content')).toBe('panel');
  });
});
