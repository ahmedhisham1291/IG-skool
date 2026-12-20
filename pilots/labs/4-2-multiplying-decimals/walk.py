"""Every challenge of the Multiplying decimals lab, by touch: python3 walk.py 390 [height] [shots]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from walk_kit import run

def slide_to(h, target):
    """Drags the digits in one move until the equation reads the target."""
    import math
    cur = h.eq().split('= ')[-1]
    cols = round(math.log10(float(cur) / float(target)))
    col_px = h.pg.locator('#scene').bounding_box()['width'] * 44 / 360
    if cols: h.drag('[data-strip]', '#scene', 0, 0, dx=cols * col_px)
    assert h.eq().split('= ')[-1] == target, (h.eq(), target)

def method(h, ra, rb, wrong_round=None, target=None):
    if wrong_round: h.tap(f'[data-round="{wrong_round}"]'); assert 'nearer' in h.text('#say') or 'one figure' in h.text('#say')
    h.tap(f'[data-round="{ra}"]'); h.tap(f'[data-round="{rb}"]')
    btns = h.pg.get_by_role('button', name='Multiply without the points', exact=False)
    btns.first.scroll_into_view_if_needed(); btns.first.tap(); h.pg.wait_for_timeout(350)

def steps(h):
    tap, btn, eq = h.tap, h.btn, h.eq
    tap('[data-card="a"]'); assert eq() == '0.4 × 3 = 1.2', eq()
    tap('[data-card="b"]'); assert eq() == '0.4 × 0.3 = 0.12', eq(); h.shot('slide')
    btn('Try one yourself'); assert eq() == '0.4 × 0.03 = 0.12', eq()
    tap('[data-strip]'); assert eq() == '0.4 × 0.03 = 0.012', eq()
    btn('Next: the cloth')
    method(h, 'a-low', 'b-high', wrong_round='a-high'); assert eq() == '34 × 2.5 = 850', eq(); h.shot('estimate')
    slide_to(h, '8.50'); assert 'smaller' in h.text('#say'), h.text('#say')
    slide_to(h, '85.0'); h.chk('placed'); btn('Check with the estimate')
    assert '85 is close to the estimate 90' in h.text('#work'), h.text('#work'); h.shot('solved')
    btn('Next: the oranges')
    method(h, 'a-high', 'b-low'); assert eq() == '18.5 × 2.3 = 425.5', eq(); h.shot('mistake')
    slide_to(h, '42.55'); btn('Check with the estimate'); btn('Next: practice')
    for ra, rb, target in [('a-low', 'b-low', '21.42'), ('a-low', 'b-low', '0.128'),
                           ('a-high', 'b-low', '2.88'), ('a-high', 'b-low', '3.300')]:
        method(h, ra, rb); slide_to(h, target); h.chk(target); btn('Check with the estimate')
        if target != '3.300': btn('Next challenge')
    assert h.sent()[-1] == {'type': 'lab-progress', 'done': 7, 'total': 7}, h.sent()
    btn('Go to free play'); h.shot('free')
    method(h, 'a-high', 'b-high'); assert eq() == '18.5 × 2.5 = 4625', eq()
    slide_to(h, '46.25'); btn('Check with the estimate'); assert 'pounds' in h.text('#say')

run(__file__, steps)
