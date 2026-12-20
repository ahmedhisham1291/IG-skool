"""Every challenge of the Area of a circle lab, by touch: python3 walk.py 390 [height] [shots]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from walk_kit import run

def measure(h, frac_r, wrong_first=True):
    """Drags the radius out: first short of the edge, then to it (frac_r = edge as a scene fraction)."""
    if wrong_first:
        h.drag('[data-radius]', '#scene', 0.5 + frac_r * 0.6, 140 / 300)
        assert 'Not at the edge' in h.text('#say'), h.text('#say')
    h.drag('[data-radius]', '#scene', 0.5 + frac_r, 140 / 300)

def solve(h, sq_right, sq_wrong, answer, wrong_answer=None):
    if sq_wrong: h.btn(sq_wrong); assert 'times two' in h.text('#say')
    h.btn(sq_right)
    if wrong_answer: h.btn(wrong_answer); assert 'square units' in h.text('#say')
    h.btn(answer)

def steps(h):
    tap, btn, eq = h.tap, h.btn, h.eq
    h.drag('[data-feteer]', '#scene', 0.5, 0.9); h.shot('row')
    btn('The row is 2 pi r wide'); assert 'whole crust' in h.text('#say')
    btn('32 slices'); btn('The row is pi r wide'); assert eq() == 'A = πr × r = πr²', eq()
    h.shot('slices'); h.chk('slices'); btn('Next: the fountain')
    measure(h, 96 / 360); assert eq() == 'A = π × 3²', eq(); h.shot('measured')
    solve(h, '3 × 3 = 9', '3 × 2 = 6', '28.3 m²', '28.3 m'); h.shot('solved'); h.chk('solved')
    assert '≈ 28.3 m² (1 d.p.)' in h.text('#work'); btn('Next: across')
    measure(h, 96 / 360); assert eq() == 'A = π × 15²', eq(); h.shot('across')
    solve(h, '15 × 15 = 225', None, '706.9 cm²'); btn('Next: practice')
    for sq, ans in [('6 × 6 = 36', '113.1 m²'), ('3.5 × 3.5 = 12.25', '38.5 m²'), ('4 × 4 = 16', '50.3 cm²'), ('5 × 5 = 25', '78.5 cm²')]:
        measure(h, 96 / 360, wrong_first=False); solve(h, sq, None, ans)
        if ans == '113.1 m²': h.pg.wait_for_timeout(1400); assert 'wet' in h.text('#say'); h.shot('cat')
        if ans != '78.5 cm²': btn('Next challenge')
    assert h.sent()[-1] == {'type': 'lab-progress', 'done': 7, 'total': 7}, h.sent()
    btn('Go to free play'); tap('[data-radius]'); assert 'r = 3 m' in h.text('#say'), h.text('#say')
    h.shot('free'); h.chk('free')

run(__file__, steps)
