import { describe, expect, it } from 'vitest';

import { parsePeopleFilters, peopleHref, peoplePageCount } from './filters';
import { personActions, personName, personStatus } from './person';
import type { Person } from './types';

const base: Person = {
  id: '10000000-0000-4000-8000-000000000003',
  role: 'teacher',
  displayName: 'Karim',
  username: null,
  parentId: null,
  parentName: null,
  deactivatedAt: null,
  createdAt: '2026-12-01T00:00:00Z',
  email: 'karim@school.example',
  lastSignInAt: null,
  invitePending: false,
  secondSteps: ['totp'],
  kidCount: 0,
  access: null,
  accessEndsAt: null,
  paid: false,
  parentDisabled: false,
};
const admin = '10000000-0000-4000-8000-000000000001';

describe('people filters', () => {
  it('reads the address and ignores what it does not know', () => {
    expect(parsePeopleFilters({ q: '  Omar ', role: 'kid', page: '3' })).toEqual({
      q: 'Omar',
      role: 'kid',
      page: 3,
    });
    expect(parsePeopleFilters({ role: 'owner', page: '-2', q: 'x'.repeat(300) })).toMatchObject({
      role: null,
      page: 1,
    });
    expect(parsePeopleFilters({ q: 'x'.repeat(300) }).q).toHaveLength(100);
  });

  it('writes the address without defaults', () => {
    expect(peopleHref({})).toBe('/admin/people');
    expect(peopleHref({ q: 'omar m', role: 'kid', page: 2 })).toBe(
      '/admin/people?q=omar+m&role=kid&page=2',
    );
    expect(peoplePageCount(0)).toBe(1);
    expect(peoplePageCount(26)).toBe(2);
  });
});

describe('person actions', () => {
  it('never offers an admin changes to their own account', () => {
    const self = personActions({ ...base, id: admin, role: 'admin' }, admin);
    expect(Object.values(self).some(Boolean)).toBe(false);
  });

  it('offers a pending teacher a new invite, and only then', () => {
    const pending = { ...base, invitePending: true };
    expect(personActions(pending, admin, { teachersOn: true }).resendInvite).toBe(true);
    expect(personActions(pending, admin, { parentWebOn: true }).resendInvite).toBe(false);
    expect(personActions(base, admin, { teachersOn: true }).resendInvite).toBe(false);
    expect(
      personActions({ ...pending, deactivatedAt: '2026-12-02T00:00:00Z' }, admin, {
        teachersOn: true,
      }).resendInvite,
    ).toBe(false);
  });

  it('offers an invited parent a new invite only while the website for parents is on', () => {
    const pending = { ...base, role: 'parent' as const, invitePending: true };
    expect(personActions(pending, admin, { parentWebOn: true }).resendInvite).toBe(true);
    expect(personActions(pending, admin, { teachersOn: true }).resendInvite).toBe(false);
  });

  it("offers a code for any active child, and the rest only for the admin's own", () => {
    const kid = { ...base, role: 'kid' as const, email: null, parentId: base.id };
    expect(personActions(kid, admin)).toMatchObject({ signInCode: true, ownChild: false });
    expect(personActions({ ...kid, parentId: admin }, admin).ownChild).toBe(true);
    const off = { ...kid, deactivatedAt: '2026-12-02T00:00:00Z' };
    expect(personActions(off, admin).signInCode).toBe(false);
    expect(personActions(base, admin)).toMatchObject({ signInCode: false, ownChild: false });
  });

  it('resets a password for kids and a second step for adults who have one', () => {
    const kid = { ...base, role: 'kid' as const, email: null, secondSteps: [] };
    expect(personActions(kid, admin)).toMatchObject({ resetTwoStep: false });
    expect(personActions(kid, admin)).not.toHaveProperty('resetPassword');
    expect(personActions(base, admin)).toMatchObject({ resetTwoStep: true });
    expect(personActions({ ...base, secondSteps: [] }, admin).resetTwoStep).toBe(false);
  });

  it('deactivates the active and reactivates the deactivated', () => {
    expect(personActions(base, admin)).toMatchObject({ deactivate: true, reactivate: false });
    const off = { ...base, deactivatedAt: '2026-12-02T00:00:00Z' };
    expect(personActions(off, admin)).toMatchObject({ deactivate: false, reactivate: true });
    expect(personStatus(off)).toBe('deactivated');
    expect(personActions({ ...base, role: 'admin' }, admin).deactivate).toBe(false);
    expect(personStatus({ ...base, role: 'kid', parentDisabled: true })).toBe('withParent');
    expect(personStatus({ ...base, invitePending: true })).toBe('invited');
  });

  it('names a person by name, then username, then email', () => {
    expect(personName({ displayName: '', username: 'omar.m', email: null })).toBe('omar.m');
    expect(personName({ displayName: '', username: null, email: 'a@b.example' })).toBe(
      'a@b.example',
    );
  });
});
