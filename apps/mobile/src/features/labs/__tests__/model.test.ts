import { LAB_SLUGS } from '@ig-skool/shared';
import {
  LAB_PAGE_CSP,
  allowLabNavigation,
  hasLab,
  labPage,
  labTitle,
  withLabPolicy,
} from '../model/page';

const SLUG = 'y8-1-3-square-cube-roots';

describe('the bundled labs', () => {
  it('carries every lab the shared list names, and nothing else', () => {
    for (const slug of LAB_SLUGS) expect(labPage(slug)).toMatch(/^<!doctype html>/i);
    expect(hasLab(SLUG)).toBe(true);
    for (const slug of ['y8-no-such-lab', '__proto__', 'toString', '', null, undefined]) {
      expect(hasLab(slug)).toBe(false);
    }
  });

  it('reads the lab title as text', () => {
    expect(labTitle(labPage(SLUG) ?? '')).toBe('Square roots and cube roots lab');
    expect(labTitle('<p>no title</p>')).toBeNull();
  });
});

describe('withLabPolicy', () => {
  it('puts the policy first in the head, before any of the page code', () => {
    const page = withLabPolicy(labPage(SLUG) ?? '');
    const meta = page.indexOf('http-equiv="Content-Security-Policy"');
    expect(meta).toBeGreaterThan(page.search(/<head>/i));
    expect(meta).toBeLessThan(page.indexOf('<script'));
    expect(meta).toBeLessThan(page.indexOf('<style'));
  });

  it('carries the bundled fonts as data, after the policy', () => {
    const page = withLabPolicy(labPage(SLUG) ?? '');
    const fonts = page.indexOf("@font-face{font-family:'Jost'");
    expect(fonts).toBeGreaterThan(page.indexOf('http-equiv="Content-Security-Policy"'));
    expect(page).toContain("font-family:'Inter'");
    expect(page).toContain('src:url(data:font/woff2;base64,');
  });

  it('adds a head when the page has none', () => {
    expect(withLabPolicy('<p>x</p><script>1</script>')).toMatch(
      /^<!doctype html><head><meta http-equiv="Content-Security-Policy"/,
    );
  });

  it('allows no request off the page', () => {
    expect(LAB_PAGE_CSP).toContain("default-src 'none'");
    expect(LAB_PAGE_CSP).not.toMatch(/https?:|\*|'self'|connect-src/);
  });
});

describe('allowLabNavigation', () => {
  it('loads the page itself once', () => {
    expect(allowLabNavigation('about:blank', false)).toBe(true);
    expect(allowLabNavigation('data:text/html;charset=utf-8,x', false)).toBe(true);
    expect(allowLabNavigation('about:blank', true)).toBe(false);
    expect(allowLabNavigation('data:text/html,<p>other page</p>', true)).toBe(false);
  });

  it('allows jumps inside the page', () => {
    expect(allowLabNavigation('about:blank#step-2', true)).toBe(true);
  });

  it.each([
    'https://example.com',
    'http://example.com',
    'file:///etc/hosts',
    'tel:123',
    'mailto:a@example.com',
    'intent://x',
    'javascript:alert(1)',
  ])('refuses %s', (url) => {
    expect(allowLabNavigation(url, false)).toBe(false);
    expect(allowLabNavigation(url, true)).toBe(false);
  });
});
