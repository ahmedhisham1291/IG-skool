import { LAB_SLUGS } from '@ig-skool/shared';
import {
  LAB_NO_ZOOM_CSS,
  LAB_PAGE_CSP,
  LAB_VIEWPORT,
  hasLab,
  labName,
  labNavigation,
  labPage,
  labTitle,
  withLabPolicy,
} from '../model/page';

const SLUG = 'y8-1-3-square-cube-roots';
const POLICY_META = `<meta http-equiv="Content-Security-Policy" content="${LAB_PAGE_CSP}">`;

describe('the bundled labs', () => {
  it('carries every lab the shared list names, and nothing else', () => {
    for (const slug of LAB_SLUGS) expect(labPage(slug)).toMatch(/^<!doctype html>/i);
    expect(hasLab(SLUG)).toBe(true);
    expect(labName('y8-no-such-lab')).toBeNull();
    for (const slug of ['y8-no-such-lab', '__proto__', 'toString', '', null, undefined]) {
      expect(hasLab(slug)).toBe(false);
    }
  });

  it('knows the title of each lab without its page', () => {
    for (const slug of LAB_SLUGS) expect(labName(slug)).toBe(labTitle(labPage(slug) ?? ''));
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

  it.each([...LAB_SLUGS])('%s gets the policy before any byte of its own', (slug) => {
    const page = withLabPolicy(labPage(slug) ?? '');
    expect(page.startsWith(`<!doctype html><head>${POLICY_META}`)).toBe(true);
    // The lab's own doctype is not repeated; its <html lang> and <head> follow the policy.
    expect(page.match(/<!doctype/gi)).toHaveLength(1);
    expect(page.indexOf('<html lang="en">')).toBeGreaterThan(POLICY_META.length);
  });

  it.each([
    '<!doctype html><!-- <head> --><script>window.early = 1</script><html><head></head></html>',
    '<!doctype html><script>var s = "<head>";</script><html><head></head></html>',
    '<script>window.early = 1</script><!doctype html><html><head></head></html>',
    '<!doctype html><html><HEAD data-x="<head>"><script>1</script></head></html>',
  ])('puts the policy before a script that comes before the real head: %s', (source) => {
    const page = withLabPolicy(source);
    expect(page.startsWith(`<!doctype html><head>${POLICY_META}`)).toBe(true);
    expect(page.indexOf(POLICY_META)).toBeLessThan(page.indexOf('<script'));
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

describe('no zoom in a lab', () => {
  const viewports = (page: string) =>
    [...page.matchAll(/<meta[^>]*name="viewport"[^>]*>/gi)].map((m) => m[0]);

  it.each([...LAB_SLUGS])('%s runs with the app viewport and the no-zoom style', (slug) => {
    const page = withLabPolicy(labPage(slug) ?? '');
    const tags = viewports(page);
    expect(tags.length).toBeGreaterThan(0);
    for (const tag of tags) expect(tag).toBe(`<meta name="viewport" content="${LAB_VIEWPORT}">`);
    expect(page).not.toMatch(/user-scalable=(yes|1)/i);
    const noZoom = page.indexOf(LAB_NO_ZOOM_CSS);
    expect(noZoom).toBeGreaterThan(0);
    // After the page's own styles, so its rules for html and body cannot undo it.
    expect(noZoom).toBeGreaterThan(page.lastIndexOf('<style', page.search(/<\/head/i) - 1) - 1);
    expect(noZoom).toBeLessThan(page.search(/<\/head/i));
  });

  it('allows no zoom of any kind', () => {
    expect(LAB_VIEWPORT).toContain('maximum-scale=1');
    expect(LAB_VIEWPORT).toContain('user-scalable=no');
    expect(LAB_NO_ZOOM_CSS).toContain('touch-action:pan-x pan-y!important');
    expect(LAB_NO_ZOOM_CSS).toContain('-webkit-text-size-adjust:100%!important');
  });

  it("replaces a page's own viewport, however it is written", () => {
    const page = withLabPolicy(
      '<!doctype html><html><head><META content=\'width=980, user-scalable=yes\' NAME=\'Viewport\'><meta charset="utf-8"><title>t</title></head><body><meta name=viewport content="maximum-scale=5"></body></html>',
    );
    expect(page).not.toMatch(/user-scalable=yes|maximum-scale=5|width=980/);
    expect(page).toContain('<meta charset="utf-8">');
    expect(viewports(page)).toHaveLength(3);
    expect(page.indexOf(LAB_NO_ZOOM_CSS)).toBeLessThan(page.indexOf('</head>'));
  });

  it('keeps a page without a head end whole', () => {
    expect(withLabPolicy('<head><meta name="x"><p>x</p>')).toMatch(
      new RegExp(`<p>x</p><style>.*</style>$`),
    );
    expect(withLabPolicy('<p>x</p><meta')).toContain('<p>x</p><meta');
  });

  it("leaves a lab's own drag areas as they are", () => {
    const source = labPage(SLUG) ?? '';
    const page = withLabPolicy(source);
    expect(page.match(/touch-action: none/g)?.length).toBe(
      source.match(/touch-action: none/g)?.length,
    );
  });
});

describe('labNavigation', () => {
  it.each(['about:blank', 'data:text/html;charset=utf-8,x'])(
    'loads the page itself once, as %s',
    (first) => {
      const navigation = labNavigation();
      expect(navigation.allow(first)).toBe(true);
      // A script that runs while the page is still parsing cannot load another page.
      expect(navigation.allow('data:text/html,<p>other page</p>')).toBe(false);
      expect(navigation.allow('data:text/html;base64,PHA+eDwvcD4=')).toBe(false);
      expect(navigation.allow('about:blank')).toBe(false);
    },
  );

  it('allows no first load once the page has started, where the first load is not asked', () => {
    const navigation = labNavigation();
    navigation.started();
    expect(navigation.allow('data:text/html,<p>other page</p>')).toBe(false);
    expect(navigation.allow('about:blank')).toBe(false);
  });

  it('allows jumps inside the page', () => {
    const navigation = labNavigation();
    expect(navigation.allow('about:blank#step-1')).toBe(true);
    expect(navigation.allow('about:blank')).toBe(true);
    navigation.started();
    expect(navigation.allow('about:blank#step-2')).toBe(true);
  });

  it.each([
    'https://example.com',
    'http://example.com',
    'file:///etc/hosts',
    'tel:123',
    'mailto:a@example.com',
    'intent://x',
    'javascript:alert(1)',
    'data:image/svg+xml,<svg/>',
    'about:srcdoc',
  ])('refuses %s', (url) => {
    const navigation = labNavigation();
    expect(navigation.allow(url)).toBe(false);
    expect(navigation.allow('about:blank')).toBe(true);
    expect(navigation.allow(url)).toBe(false);
  });
});
