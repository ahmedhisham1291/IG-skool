"""Every challenge of the Solving equations lab, by touch: python3 walk.py 390 [height] [shots]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from walk_kit import run

def steps(h):
    eq, tap, btn = h.eq, h.tap, h.btn
    # Step 1: one pan tips, both pans stay level, split by hand, check.
    tap('[data-block="0"]'); assert eq() == '3x < 19', eq(); h.shot('tipped')
    tap('[data-block="3"]'); assert eq() == '3x = 15', eq()
    tap('[data-cut="0"]'); assert 'not equal' in h.text('#say')
    tap('[data-cut="1"]'); h.shot('groups'); h.chk('groups')
    btn('Keep one group on each pan'); assert eq() == 'x = 5', eq()
    btn('Check: put 5 back in place of x'); assert '3 × 5 + 4 = 15 + 4 = 19' in h.text('#work')
    h.shot('solved'); h.chk('solved'); btn('Next: one side')
    # Step 2: Omar's one-sided mistake, fixed by a drag to the tray; the group button as backup.
    assert eq() == '4x < 32', eq()
    h.drag('[data-block="2"]', '#scale', 0.5, 0.92); assert eq() == '4x = 24', eq()
    btn('3 groups'); assert 'cut a bag' in h.text('#say')
    btn('4 groups'); btn('Keep one group on each pan'); assert eq() == 'x = 6'
    btn('Check: put 6 back in place of x'); btn('Next: the machine')
    # Step 3: the machine, a wrong card, then a tap and a drag.
    tap('[data-op="div"]'); assert 'not the last step' in h.text('#feedback')
    tap('[data-op="add"]'); h.drag('[data-op="div"]', '#machine', 0.66, 0.53)
    btn('Check: put 7 into the machine'); assert '2 × 7 − 5 = 14 − 5 = 9' in h.text('#work')
    h.shot('machine'); h.chk('machine'); btn('Next: practice')
    tap('[data-block="0"]'); tap('[data-block="2"]'); tap('[data-cut="0"]')
    btn('Keep one group on each pan'); assert eq() == 'x = 4'
    btn('Check: put 4 back in place of x'); btn('Next challenge')
    tap('[data-block="4"]'); assert eq() == '5x + 3 > 35', eq(); tap('[data-block="0"]')
    btn('5 groups'); btn('Keep one group on each pan'); assert eq() == 'x = 7'
    btn('Check: put 7 back in place of x'); h.pg.wait_for_timeout(1200); assert 'cat' in eq(), eq()
    h.shot('cat'); h.chk('cat'); tap('[data-cat]'); assert eq() == '5x + 3 = 38', eq(); btn('Next challenge')
    tap('[data-op="add"]'); tap('[data-op="div"]'); btn('Check: put 5 into the machine'); btn('Next challenge')
    tap('[data-block="0"]'); tap('[data-block="2"]'); tap('[data-cut="0"]')
    assert 'not equal' in h.text('#say'); tap('[data-cut="0"]'); tap('[data-cut="1"]')
    btn('Keep one group on each pan'); assert eq() == '2x = 14', eq()
    tap('[data-cut="0"]'); btn('Keep one group on each pan'); assert eq() == 'x = 7'
    btn('Check: put 7 back in place of x')
    assert h.sent()[-1] == {'type': 'lab-progress', 'done': 7, 'total': 7}, h.sent()
    btn('Go to free play'); h.shot('free'); h.chk('free')
    btn('More: Bags of dates'); tap('[data-block="0"]')
    right = h.pg.locator('[data-block]').count(); tap(f'[data-block="{right - 1}"]')
    tap('[data-cut="0"]'); tap('[data-cut="1"]'); tap('[data-cut="2"]')
    btn('Keep one group on each pan'); assert eq().startswith('x = '), eq()

run(__file__, steps)
