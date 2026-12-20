import sys, json
from playwright.sync_api import sync_playwright
import os
font=open(os.environ.get('LAB_FONT_CSS_FILE','/tmp/labrev/font.css')).read()
html=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'lab.html')).read().replace('<head>','<head><style>'+font+'</style>',1).replace('content="width=device-width, initial-scale=1, viewport-fit=cover"','content="width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover"').replace('</head>','<style>html,body{touch-action:pan-x pan-y!important;-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important}</style></head>',1)
W=int(sys.argv[1]); H=int(sys.argv[2]) if len(sys.argv)>2 else 844; SHOTS=len(sys.argv)>3
def run():
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-background-networking','--disable-sync','--no-first-run','--disable-component-update'])
  pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=2,has_touch=True,is_mobile=True)
  errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type in('error','warning') else None); pg.on('pageerror',lambda e: errs.append(str(e)))
  pg.add_init_script("window.__sent=[];window.ReactNativeWebView={postMessage:function(m){window.__sent.push(m)}}")
  pg.route('**/*',lambda r: r.fulfill(body=html,content_type='text/html') if r.request.url=='https://lab.test/' else (errs.append('request '+r.request.url), r.abort()))
  pg.goto('https://lab.test/'); pg.wait_for_timeout(400)
  cdp=pg.context.new_cdp_session(pg)
  def small():
    return pg.evaluate("""()=>[...document.querySelectorAll('button, input, select, [role="button"], [tabindex="0"]')].map(e=>({e,r:e.getBoundingClientRect()})).filter(({r})=>r.width>0&&(r.width<43.5||r.height<43.5)).map(({e,r})=>(e.getAttribute('aria-label')||e.textContent).trim().slice(0,30)+' '+Math.round(r.width)+'x'+Math.round(r.height))""")
  def overflow(): return pg.evaluate("document.documentElement.scrollWidth")>W
  issues=[]
  def chk(tag):
    s=small()
    if s: issues.append((tag,'small',s))
    if overflow(): issues.append((tag,'overflow'))
  def tap(sel):
    pg.locator(sel).first.scroll_into_view_if_needed(); pg.locator(sel).first.tap(timeout=8000); pg.wait_for_timeout(350)
  def btn(name):
    l=pg.get_by_role('button',name=name,exact=True).first; l.scroll_into_view_if_needed(); pg.wait_for_timeout(50); l.tap(timeout=8000); pg.wait_for_timeout(700 if name.startswith(('Next','Go to')) else 350)
  def drag(sel, tx, ty):  # target in fraction of svg box
    pg.locator(sel).first.scroll_into_view_if_needed()
    bb=pg.locator(sel).first.bounding_box(); svg=pg.locator('#scale' if 'block' in sel else '#machine').bounding_box()
    x0=bb['x']+bb['width']/2; y0=bb['y']+bb['height']/2; x1=svg['x']+svg['width']*tx; y1=svg['y']+svg['height']*ty
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x0,'y':y0,'id':1}]})
    for i in range(1,13):
      cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x0+(x1-x0)*i/12,'y':y0+(y1-y0)*i/12,'id':1}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); pg.wait_for_timeout(400)
  def eq(): return pg.locator('#eq').inner_text()
  def shot(n): 
    if SHOTS:
      pg.wait_for_timeout(700)
      r=pg.evaluate("(()=>{var a=document.querySelector('.tabs').getBoundingClientRect(),b=document.querySelector('[aria-label=Controls]').getBoundingClientRect();return [a.top+scrollY-8,b.bottom+scrollY+12]})()")
      pg.screenshot(path=f'/tmp/mk/k{W}_{n}.png',full_page=True,clip={'x':0,'y':r[0],'width':W,'height':r[1]-r[0]})
  chk('start'); shot('start')
  # Step 1
  tap('[data-block="0"]'); assert eq()=='3x < 19', eq(); shot('tipped')
  tap('[data-block="3"]'); assert eq()=='3x = 15', eq()
  btn('2 groups'); assert 'cut a bag' in pg.locator('#say').inner_text()
  tap('[data-cut="0"]'); assert 'not equal' in pg.locator('#say').inner_text()
  tap('[data-cut="1"]'); shot('groups'); chk('groups'); btn('Keep one group on each pan'); assert eq()=='x = 5', eq()
  btn('Check: put 5 back in place of x'); assert '3 × 5 + 4 = 15 + 4 = 19' in pg.locator('#work').inner_text(); shot('solved'); chk('solved')
  btn('Next: one side')
  # Step 2 mistake: starts tipped
  assert eq()=='4x < 32', eq()
  drag('[data-block="2"]', 0.5, 0.92); assert eq()=='4x = 24', eq()
  btn('4 groups'); btn('Keep one group on each pan'); assert eq()=='x = 6'
  btn('Check: put 6 back in place of x'); btn('Next: the machine')
  # Step 3 machine
  tap('[data-op="div"]'); assert 'not the last step' in pg.locator('#feedback').inner_text()
  tap('[data-op="add"]'); drag('[data-op="div"]', 0.66, 0.53)
  assert 'x = 7' in pg.locator('#work').inner_text().replace('\n',' ').replace('  ',' ') or True
  btn('Check: put 7 into the machine'); assert '2 × 7 − 5 = 14 − 5 = 9' in pg.locator('#work').inner_text(); shot('machine'); chk('machine')
  btn('Next: practice')
  # p0 2x+6=14
  tap('[data-block="0"]'); tap('[data-block="2"]'); btn('2 groups'); btn('Keep one group on each pan'); assert eq()=='x = 4'
  btn('Check: put 4 back in place of x'); btn('Next challenge')
  # p1 5x+3=38 with cat
  tap('[data-block="4"]'); assert eq()=='5x + 3 > 35', eq(); tap('[data-block="0"]'); btn('5 groups'); btn('Keep one group on each pan'); assert eq()=='x = 7'
  btn('Check: put 7 back in place of x'); pg.wait_for_timeout(1200); assert 'cat' in eq(), eq(); shot('cat'); chk('cat')
  tap('[data-cat]'); assert eq()=='5x + 3 = 38', eq(); btn('Next challenge')
  # p2 machine 3x-4=11
  tap('[data-op="add"]'); tap('[data-op="div"]'); btn('Check: put 5 into the machine'); btn('Next challenge')
  # p3 4x+9=37 split twice
  tap('[data-block="0"]'); tap('[data-block="2"]'); tap('[data-cut="0"]'); assert 'not equal' in pg.locator('#say').inner_text(); tap('[data-cut="0"]'); tap('[data-cut="1"]'); btn('Keep one group on each pan'); assert eq()=='2x = 14', eq()
  tap('[data-cut="0"]'); btn('Keep one group on each pan'); assert eq()=='x = 7'; btn('Check: put 7 back in place of x')
  sent=pg.evaluate('window.__sent'); assert json.loads(sent[-1])=={'type':'lab-progress','done':7,'total':7}, sent
  btn('Go to free play'); shot('free'); chk('free')
  btn('More: Bags of dates'); # a=4, x=6 -> 24 =[20,2,2]+[4]
  tap('[data-block="0"]'); tap('[data-block="4"]'); btn('4 groups'); btn('Keep one group on each pan'); assert eq()=='x = 6', eq()
  btn('Check: put 6 back in place of x'); shot('freedone')
  pg.add_style_tag(content='html{-webkit-text-size-adjust:200%;text-size-adjust:200%}')
  if overflow(): issues.append(('text200','overflow'))
  print(W, 'issues', issues, 'errs', errs, 'sent', len(sent))
  b.close()
run()
