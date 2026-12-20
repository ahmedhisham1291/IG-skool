"""Every challenge of the Perimeter lab, by touch: python3 walk.py 390 [height] [shots]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from walk_kit import run

def corners(h, n):
    for _ in range(n): h.tap('[data-walker]')

def steps(h):
    tap, btn, eq = h.tap, h.btn, h.eq
    # Step 1: drag the ant along the bottom (4 edges), then corner by corner.
    h.drag('[data-walker]', '#scene', 320 / 360, 249 / 300)
    assert eq() == '4 = 4 so far', eq(); h.shot('walking')
    corners(h, 5); assert eq() == '4 + 1 + 2 + 2 + 2 + 3 = 14 cm', eq(); h.shot('walked'); h.chk('walked')
    btn('Next: the pitch')
    corners(h, 2); assert eq() == '50 + 30 = 80 so far', eq(); corners(h, 2)
    assert '2 × (50 + 30) = 2 × 80 = 160 m' in h.text('#work'); btn('Next: the garden')
    assert h.pg.locator('[data-walker]').count() == 0
    h.drag('[data-stick="0"]', '#scene', 0.2, 0.2); assert 'long side' in h.text('#say')
    h.drag('[data-stick="0"]', '#scene', 0.5, 0.85); assert '10 − 6 = 4 m' in h.text('#work'), h.text('#work')
    h.shot('stick'); tap('[data-stick="1"]'); corners(h, 6)
    assert eq() == '10 + 4 + 4 + 4 + 6 + 8 = 36 m', eq(); h.shot('garden'); btn('Next: practice')
    corners(h, 2); assert 'goat could walk out' in h.text('#say'); h.shot('goat'); corners(h, 2)
    assert '38 m' in eq(); btn('Next challenge')
    corners(h, 4); assert 'roll the tiles' in h.text('#say')
    h.drag('[data-roller]', '#scene', 0.5, 0.6); tap('[data-roller]')
    assert 'carpet 24 m²' in h.text('#say'), h.text('#say'); h.shot('tiles'); h.chk('tiles'); btn('Next challenge')
    corners(h, 3); assert eq() == '4 + 5 + 3 = 12 m', eq(); btn('Next challenge')
    tap('[data-stick="0"]'); tap('[data-stick="1"]'); corners(h, 6)
    assert eq() == '12 + 3 + 7 + 6 + 5 + 9 = 42 m', eq()
    assert h.sent()[-1] == {'type': 'lab-progress', 'done': 7, 'total': 7}, h.sent()
    btn('Go to free play'); h.drag('[data-corner]', '#scene', 0.47, 0.5)
    assert 'Fence' in eq(); h.shot('free'); h.chk('free')

run(__file__, steps)
