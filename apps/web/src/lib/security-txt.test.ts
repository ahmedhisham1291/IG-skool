import { describe, expect, it } from 'vitest';

import { robotsRules, securityTxt } from './security-txt';

describe('securityTxt', () => {
  const text = securityTxt(new Date('2026-12-27T15:30:00Z'));

  it('names the contact and the policy', () => {
    expect(text).toContain('Contact: mailto:support@ig-skool.com?subject=Security\n');
    expect(text).toContain('/SECURITY.md\n');
  });

  it('expires 180 days after the day it is asked for', () => {
    expect(text).toContain('Expires: 2027-06-25T00:00:00.000Z\n');
  });

  it('says nothing else', () => {
    expect(text.trimEnd().split('\n')).toHaveLength(4);
  });
});

describe('robotsRules', () => {
  it('closes everything while the web is not open to parents', () => {
    expect(robotsRules(false)).toEqual({ userAgent: '*', disallow: '/' });
  });

  it('blocks nothing when it is, so that a crawler can read the noindex of the other pages', () => {
    expect(robotsRules(true)).toEqual({ userAgent: '*', allow: '/' });
  });
});
