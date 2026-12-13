import { describe, expect, it } from 'vitest';
import { safeNextPath, withNext } from './next-path';

describe('safeNextPath', () => {
  it('keeps a same-site path and its query', () => {
    expect(safeNextPath('/admin/content?page=2')).toBe('/admin/content?page=2');
  });

  it.each([
    ['https://evil.example/x'],
    ['//evil.example'],
    ['/\\evil.example'],
    ['/\r\nadmin'],
    ['/%0d%0aadmin'],
    ['/admin%0d%0a/x%0d%0a'],
    ['/admin/content//evil.example'],
    ['/admin\\x\\y'],
    ['/admin/%5c%5cevil.example'],
    ['/%2f%2fevil.example'],
    ['/admin?next=https://evil.example'],
    ['javascript:alert(1)'],
    ['admin'],
    [''],
    ['/sign-in'],
    ['/sign-in/verify'],
    ['/auth/confirm?x=1'],
  ])('refuses %j', (raw) => {
    expect(safeNextPath(raw)).toBeNull();
  });

  it('refuses values that are not strings or are too long', () => {
    expect(safeNextPath(undefined)).toBeNull();
    expect(safeNextPath(`/${'a'.repeat(600)}`)).toBeNull();
  });
});

describe('withNext', () => {
  it('adds an encoded next, or nothing when it is unsafe or the root', () => {
    expect(withNext('/sign-in', '/admin/people')).toBe('/sign-in?next=%2Fadmin%2Fpeople');
    expect(withNext('/sign-in?reason=idle', '/admin')).toBe('/sign-in?reason=idle&next=%2Fadmin');
    expect(withNext('/sign-in', '//evil')).toBe('/sign-in');
    expect(withNext('/sign-in', '/')).toBe('/sign-in');
  });
});
