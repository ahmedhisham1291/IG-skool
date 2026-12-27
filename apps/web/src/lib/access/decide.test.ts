import { describe, expect, it } from 'vitest';
import { decideAccess, destinationAfterSignIn, type SessionState } from './decide';

const staff = (over: Partial<SessionState> = {}): SessionState => ({
  strong: true,
  hasSecondStep: true,
  role: 'admin',
  idleExpired: false,
  secondStepRequired: true,
  replaced: false,
  ...over,
});

describe('decideAccess without a session', () => {
  it('shows the sign-in page', () => {
    expect(decideAccess('/sign-in', '', null)).toEqual({ kind: 'allow' });
  });

  it('sends a panel page to sign-in and remembers where the user was going', () => {
    expect(decideAccess('/admin/content', '?q=1', null)).toEqual({
      kind: 'redirect',
      to: '/sign-in?next=%2Fadmin%2Fcontent%3Fq%3D1',
      signOut: false,
    });
  });

  it('shows the front page, sign-up and the public pages', () => {
    for (const path of ['/', '/sign-up', '/sign-up/confirm', '/privacy', '/terms', '/support']) {
      expect(decideAccess(path, '', null)).toEqual({ kind: 'allow' });
    }
  });

  it('keeps the parent area behind sign-in', () => {
    expect(decideAccess('/family', '', null)).toMatchObject({ to: '/sign-in?next=%2Ffamily' });
  });

  it('sends the second step and set-password to plain sign-in', () => {
    for (const path of ['/sign-in/verify', '/sign-in/setup', '/set-password']) {
      expect(decideAccess(path, '', null)).toMatchObject({ kind: 'redirect', to: '/sign-in' });
    }
  });

  it('shows "Forgot password?" to a visitor without a session', () => {
    expect(decideAccess('/sign-in/reset', '', null)).toEqual({ kind: 'allow' });
  });

  it('leaves the confirm link handler and the gallery open', () => {
    expect(decideAccess('/auth/confirm', '?token_hash=x', null).kind).toBe('allow');
    expect(decideAccess('/gallery/sign-in', '', null).kind).toBe('allow');
  });
});

describe('decideAccess with a weak session', () => {
  it('asks for the second step before any panel page', () => {
    expect(decideAccess('/admin/content', '', staff({ strong: false }))).toEqual({
      kind: 'redirect',
      to: '/sign-in/verify?next=%2Fadmin%2Fcontent',
      signOut: false,
    });
  });

  it('allows the code page and keeps the session alive', () => {
    expect(decideAccess('/sign-in/verify', '', staff({ strong: false }))).toEqual({
      kind: 'allow',
    });
  });

  it('sends a user without a second step to enrol, from anywhere but set-password', () => {
    const fresh = staff({ strong: false, hasSecondStep: false, role: 'teacher' });
    expect(decideAccess('/teacher/classes', '', fresh)).toMatchObject({
      to: '/sign-in/setup?next=%2Fteacher%2Fclasses',
    });
    expect(decideAccess('/sign-in/verify', '', fresh)).toMatchObject({ to: '/sign-in/setup' });
    expect(decideAccess('/set-password', '', fresh).kind).toBe('allow');
    expect(decideAccess('/sign-in/setup', '', fresh).kind).toBe('allow');
  });

  it('asks for the second step before a password change when one exists', () => {
    expect(decideAccess('/set-password', '', staff({ strong: false }))).toMatchObject({
      to: '/sign-in/verify?next=%2Fset-password',
    });
  });

  it('keeps next through the steps', () => {
    expect(
      decideAccess('/sign-in', '?next=%2Fadmin%2Fquestions', staff({ strong: false })),
    ).toMatchObject({ to: '/sign-in/verify?next=%2Fadmin%2Fquestions' });
  });
});

describe('decideAccess with a strong session', () => {
  it('lets admins and editors into the admin area', () => {
    expect(decideAccess('/admin/content', '', staff()).kind).toBe('allow');
    expect(decideAccess('/admin/questions', '', staff({ role: 'editor' })).kind).toBe('allow');
  });

  it('keeps people and reports for admins only', () => {
    expect(decideAccess('/admin/people', '', staff({ role: 'editor' }))).toMatchObject({
      to: '/admin/content',
    });
    expect(decideAccess('/admin/people', '', staff()).kind).toBe('allow');
  });

  it('keeps every W19 address from editors and teachers, typed in or deep', () => {
    const adminOnly = [
      '/admin/people',
      '/admin/people/10000000-0000-4000-8000-000000000007',
      '/admin/reports',
      '/admin/reports/audit',
      '/admin/reports/audit?actor=10000000-0000-4000-8000-000000000001',
      '/admin/settings',
    ];
    for (const address of adminOnly) {
      const [path = '', query = ''] = address.split('?');
      const search = query ? `?${query}` : '';
      expect(decideAccess(path, search, staff({ role: 'editor' }))).toMatchObject({
        to: '/admin/content',
      });
      expect(decideAccess(path, search, staff({ role: 'teacher' }))).toMatchObject({
        to: '/teacher/classes',
      });
      expect(decideAccess(path, search, staff()).kind).toBe('allow');
    }
    expect(
      decideAccess('/sign-in/verify', '?next=%2Fadmin%2Fsettings', staff({ role: 'editor' })),
    ).toMatchObject({ to: '/admin/content' });
  });

  it('keeps teachers to the teacher area and others out of it', () => {
    expect(decideAccess('/admin/content', '', staff({ role: 'teacher' }))).toMatchObject({
      to: '/teacher/classes',
    });
    expect(decideAccess('/teacher/classes', '', staff({ role: 'teacher' })).kind).toBe('allow');
    expect(decideAccess('/teacher/classes', '', staff({ role: 'editor' }))).toMatchObject({
      to: '/admin/content',
    });
  });

  it('moves a signed-in user off the sign-in pages, to next when allowed', () => {
    expect(decideAccess('/sign-in', '', staff())).toMatchObject({ to: '/admin/content' });
    expect(decideAccess('/', '', staff({ role: 'teacher' }))).toMatchObject({
      to: '/teacher/classes',
    });
    expect(decideAccess('/sign-in/verify', '?next=%2Fadmin%2Fpeople', staff())).toMatchObject({
      to: '/admin/people',
    });
    expect(
      decideAccess('/sign-in/verify', '?next=%2Fadmin%2Fpeople', staff({ role: 'editor' })),
    ).toMatchObject({ to: '/admin/content' });
  });

  it('allows the pages the role may reach', () => {
    expect(decideAccess('/admin/content', '', staff())).toEqual({ kind: 'allow' });
  });
});

describe('decideAccess for a parent (docs/adr/0122)', () => {
  const parent = (over: Partial<SessionState> = {}) => staff({ role: 'parent', ...over });
  const kid = '10000000-0000-4000-8000-000000000007';

  it('opens the parent area and nothing of the panel, typed in or deep', () => {
    expect(decideAccess('/family', '', parent())).toEqual({ kind: 'allow' });
    expect(decideAccess(`/family/${kid}`, '?show=attempts', parent())).toEqual({ kind: 'allow' });
    const staffOnly = [
      '/admin',
      '/admin/content',
      '/admin/people',
      `/admin/people/${kid}`,
      '/admin/settings',
      '/admin/reports/export/usage',
      '/admin/content/labs/some-lab',
      '/teacher/classes',
      `/teacher/classes/${kid}/kids/${kid}`,
      '/account/security',
      '/familyx',
      '/a-page-added-later',
    ];
    for (const path of staffOnly) {
      expect(decideAccess(path, '', parent())).toEqual({
        kind: 'redirect',
        to: '/family',
        signOut: false,
      });
    }
  });

  it('keeps staff out of the parent area', () => {
    expect(decideAccess('/family', '', staff())).toMatchObject({ to: '/admin/content' });
    expect(decideAccess(`/family/${kid}`, '', staff({ role: 'editor' }))).toMatchObject({
      to: '/admin/content',
    });
  });

  it('has no second step to ask for at launch (docs/adr/0132)', () => {
    const launch = parent({ secondStepRequired: false, hasSecondStep: false });
    expect(decideAccess('/family', '', launch)).toEqual({ kind: 'allow' });
    expect(decideAccess('/sign-in/setup', '', launch)).toMatchObject({ to: '/family' });
    // A session that never became the one session signs in again; a reset sets its password first.
    const unclaimed = { ...launch, strong: false };
    for (const path of ['/family', '/sign-in/setup', '/sign-in/verify', '/sign-in']) {
      expect(decideAccess(path, '', unclaimed)).toMatchObject({ to: '/sign-in', signOut: true });
    }
    expect(decideAccess('/set-password', '', unclaimed)).toEqual({ kind: 'allow' });
  });

  it('signs a replaced session out and says why, on every page', () => {
    const replaced = parent({ strong: false, replaced: true, secondStepRequired: false });
    for (const path of ['/family', '/sign-in/setup', '/set-password', '/']) {
      expect(decideAccess(path, '', replaced)).toEqual({
        kind: 'redirect',
        to: '/sign-in?reason=replaced',
        signOut: true,
      });
    }
  });

  it('asks for the second step first, and to add one when there is none', () => {
    expect(decideAccess('/family', '', parent({ strong: false }))).toMatchObject({
      to: '/sign-in/verify?next=%2Ffamily',
    });
    const fresh = parent({ strong: false, hasSecondStep: false });
    expect(decideAccess('/family', '', fresh)).toMatchObject({
      to: '/sign-in/setup?next=%2Ffamily',
    });
    expect(decideAccess('/sign-up', '', fresh)).toMatchObject({ to: '/sign-in/setup' });
  });

  it('goes home from the public and sign-in pages, and never to a staff page through next', () => {
    for (const path of ['/', '/sign-in', '/sign-up']) {
      expect(decideAccess(path, '', parent())).toMatchObject({ to: '/family' });
    }
    expect(decideAccess('/sign-in/verify', '?next=%2Fadmin%2Fpeople', parent())).toMatchObject({
      to: '/family',
    });
    expect(destinationAfterSignIn('parent', `/family/${kid}`)).toBe(`/family/${kid}`);
  });

  it('signs out after the idle limit, like staff', () => {
    expect(decideAccess('/family', '', parent({ idleExpired: true }))).toMatchObject({
      to: '/sign-in?reason=idle',
      signOut: true,
    });
  });
});

describe('decideAccess refusals', () => {
  it('signs out an idle session', () => {
    expect(decideAccess('/admin/content', '', staff({ idleExpired: true }))).toEqual({
      kind: 'redirect',
      to: '/sign-in?reason=idle',
      signOut: true,
    });
  });

  it('signs out kids and deactivated accounts', () => {
    for (const role of ['kid', null] as const) {
      expect(decideAccess('/admin/content', '', staff({ role }))).toEqual({
        kind: 'redirect',
        to: '/sign-in?reason=refused',
        signOut: true,
      });
    }
  });

  it('signs out a kid who opened a reset code or link, wherever they land', () => {
    for (const path of ['/set-password', '/sign-in/setup', '/sign-in/reset', '/auth/x', '/']) {
      const weak = staff({ role: 'kid', strong: false, hasSecondStep: false });
      expect(decideAccess(path, '', weak)).toEqual({
        kind: 'redirect',
        to: '/sign-in?reason=refused',
        signOut: true,
      });
    }
  });

  it('lets the page handle a role that could not be read', () => {
    expect(decideAccess('/admin/content', '', staff({ role: undefined }))).toEqual({
      kind: 'allow',
    });
  });
});

describe('destinationAfterSignIn', () => {
  it('ignores foreign and unsafe destinations', () => {
    expect(destinationAfterSignIn('admin', 'https://evil.example')).toBe('/admin/content');
    expect(destinationAfterSignIn('admin', '//evil.example')).toBe('/admin/content');
    expect(destinationAfterSignIn('teacher', '/admin/content')).toBe('/teacher/classes');
    expect(destinationAfterSignIn('admin', '/admin/questions?tag=algebra')).toBe(
      '/admin/questions?tag=algebra',
    );
  });
});
