"""Drives a lesson lab by touch in headless Chrome, as the phone app shows it (no zoom).

    python3 pilots/labs/<lab>/walk.py 390 [height] [shots]

Each lab's walk.py calls run(__file__, steps) with steps(h), using the helpers on h. The fonts
come from LAB_FONT_CSS_FILE (the LAB_FONT_CSS string of a generated pages file), if it is set.
Fails on any console error, request, tap target under 44 points or sideways scrolling.
"""
import json, os, sys
from playwright.sync_api import sync_playwright

NO_ZOOM = ('width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, '
           'user-scalable=no, viewport-fit=cover')

class H:
    def __init__(self, pg, cdp, W, shots, out):
        self.pg, self.cdp, self.W, self.shots, self.out, self.issues = pg, cdp, W, shots, out, []
    def small(self):
        return self.pg.evaluate("""()=>[...document.querySelectorAll('button, input, select, [role="button"], [tabindex="0"]')]
          .map(e=>({e,r:e.getBoundingClientRect()})).filter(({r})=>r.width>0&&(r.width<43.5||r.height<43.5))
          .map(({e,r})=>(e.getAttribute('aria-label')||e.textContent).trim().slice(0,30)+' '+Math.round(r.width)+'x'+Math.round(r.height))""")
    def chk(self, tag):
        s = self.small()
        if s: self.issues.append((tag, 'small', s))
        if self.pg.evaluate('document.documentElement.scrollWidth') > self.W: self.issues.append((tag, 'overflow'))
    def tap(self, sel):
        """A finger tap on the middle of the piece (Playwright's own visibility check misreads some SVG groups)."""
        l = self.pg.locator(sel).first
        l.scroll_into_view_if_needed(); self.pg.wait_for_timeout(50)
        bb = l.bounding_box()
        self.pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
        self.pg.wait_for_timeout(350)
    def btn(self, name):
        l = self.pg.get_by_role('button', name=name, exact=True).first
        l.scroll_into_view_if_needed(); self.pg.wait_for_timeout(50); l.tap(timeout=8000)
        self.pg.wait_for_timeout(700 if name.startswith(('Next', 'Go to')) else 350)
    def tab(self, name):
        l = self.pg.get_by_role('tab', name=name).first
        l.scroll_into_view_if_needed(); l.tap(timeout=8000); self.pg.wait_for_timeout(700)
    def drag(self, sel, svg_sel, tx, ty, dx=None):
        """A finger drag from the middle of sel to (tx, ty) as fractions of the scene, or by dx px."""
        pg = self.pg
        pg.locator(sel).first.scroll_into_view_if_needed()
        bb = pg.locator(sel).first.bounding_box(); sv = pg.locator(svg_sel).bounding_box()
        x0 = bb['x'] + bb['width'] / 2; y0 = bb['y'] + bb['height'] / 2
        x1 = x0 + dx if dx is not None else sv['x'] + sv['width'] * tx
        y1 = y0 if dx is not None else sv['y'] + sv['height'] * ty
        self.cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0, 'id': 1}]})
        for i in range(1, 13):
            self.cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [
                {'x': x0 + (x1 - x0) * i / 12, 'y': y0 + (y1 - y0) * i / 12, 'id': 1}]})
        self.cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        pg.wait_for_timeout(400)
    def text(self, sel): return self.pg.locator(sel).inner_text()
    def eq(self): return self.text('#eq')
    def sent(self): return [json.loads(m) for m in self.pg.evaluate('window.__sent')]
    def shot(self, name):
        if not self.shots: return
        self.pg.wait_for_timeout(700)
        r = self.pg.evaluate("""(()=>{var a=document.querySelector('.tabs').getBoundingClientRect(),
          b=document.querySelector('.layout').getBoundingClientRect();return [a.top+scrollY-8,b.bottom+scrollY+12]})()""")
        self.pg.screenshot(path=os.path.join(self.out, f'{self.W}_{name}.png'), full_page=True,
                           clip={'x': 0, 'y': r[0], 'width': self.W, 'height': r[1] - r[0]})

def run(walk_file, steps):
    W = int(sys.argv[1]); H_ = int(sys.argv[2]) if len(sys.argv) > 2 else 844
    shots = len(sys.argv) > 3
    here = os.path.dirname(os.path.abspath(walk_file))
    out = os.environ.get('LAB_SHOTS_DIR', '/tmp/lab-shots/' + os.path.basename(here))
    os.makedirs(out, exist_ok=True)
    font = ''
    if os.environ.get('LAB_FONT_CSS_FILE'): font = open(os.environ['LAB_FONT_CSS_FILE']).read()
    html = open(os.path.join(here, 'lab.html')).read()
    html = html.replace('<head>', '<head><style>' + font + '</style>', 1)
    html = html.replace('content="width=device-width, initial-scale=1, viewport-fit=cover"', 'content="' + NO_ZOOM + '"')
    html = html.replace('</head>', '<style>html,body{touch-action:pan-x pan-y!important;-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important}</style></head>', 1)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome',
                              args=['--disable-background-networking', '--disable-sync', '--no-first-run', '--disable-component-update'])
        pg = b.new_page(viewport={'width': W, 'height': H_}, device_scale_factor=2, has_touch=True, is_mobile=True)
        errs = []
        pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("window.__sent=[];window.ReactNativeWebView={postMessage:function(m){window.__sent.push(m)}}")
        pg.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html') if r.request.url == 'https://lab.test/'
                 else (errs.append('request ' + r.request.url), r.abort()))
        pg.goto('https://lab.test/'); pg.wait_for_timeout(400)
        h = H(pg, pg.context.new_cdp_session(pg), W, shots, out)
        h.chk('start'); h.shot('start')
        steps(h)
        pg.add_style_tag(content='html{-webkit-text-size-adjust:200%;text-size-adjust:200%}')
        if pg.evaluate('document.documentElement.scrollWidth') > W: h.issues.append(('text200', 'overflow'))
        print(W, 'issues', h.issues, 'errs', errs, 'progress', h.sent()[-1] if h.sent() else None)
        b.close()
        if h.issues or errs: sys.exit(1)
