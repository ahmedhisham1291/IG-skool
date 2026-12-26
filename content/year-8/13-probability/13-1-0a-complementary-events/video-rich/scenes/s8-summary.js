// Scene 8, summary: the idea sentence, the rule, the memory hook; then back at the fair Talia
// spins, and the arrow stops one slice away from gold.
(() => {
  const W = Work;
  const { P, by, ink } = St;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  Lesson.add({
    id: 's8',
    draw(t, S) {
      const tCE = S.said('Complementary events are'),
        tMust = S.said('One of them must'),
        tBoth = S.said('and they cannot'),
        tFill = S.said('Together they fill'),
        tTake = S.said('So take away'),
        tHook = S.said('And remember'),
        tSpin = S.said('Now Talia spins'),
        tOh = S.said('Oh!'),
        tWell = S.said('Well'),
        tNext = S.said('Next time');
      const F = D.fair;
      if (t < tSpin - 0.2) {
        let s = Board.board(t, { label: 'Summary' });
        s += Wheel.draw({
          x: 500,
          y: 500,
          r: 300,
          w: F,
          size: 44,
          lift: (n) => (n === 'gold' ? Wheel.up(t, tCE + 0.6, tFill) + Wheel.up(t, tTake) : 0),
          text: (n) => [n],
          hub: t > tFill + 0.7 && t < tTake ? ['whole', '1', W.fadeIn(t, tFill + 0.7)] : null,
          ring: (n) => (t > tHook && n !== 'gold' ? W.SKY_D : null),
        });
        const X = 960;
        s += ink(t, tCE, X, 190, 'Complementary events:', { size: 48, fill: W.INK2 });
        s += ink(t, tCE + 1.2, X, 280, 'an event, and not that event', J(64));
        s += ink(t, tMust, X, 390, '✓  one of them must happen', J(52, W.GREEN_D));
        s += ink(t, tBoth, X, 465, '✓  they cannot both happen', J(52, W.GREEN_D));
        s += ink(t, tFill, X, 580, 'whole wheel  =  1  or  100%', J(60));
        s += ink(t, tTake, X, 700, 'P(A′)  =  1 − P(A)', J(92, W.SKY_D));
        s += HUD.timedPill(t, 1370, 840, 'the slice, and the rest of the wheel', tHook, {
          tone: 'brass',
          size: 50,
        });
        return s;
      }
      // the fair again: the arrow turns, slows, and stops on purple, next to gold
      const stop = 95; // hundredths: the middle of purple (90 to 100)
      const u = 1 - (1 - K.prog(t, tSpin, tOh - tSpin)) ** 3;
      let s = Fair.scene() + Fair.camel(1640, 930, 430) + Fair.stand(1060, 470, 300);
      s += Wheel.draw({
        x: 1060,
        y: 470,
        r: 300,
        w: F,
        size: 42,
        text: (n) => (n === 'gold' ? ['gold', D.dec(F.of('gold'))] : n === 'purple' ? null : [n]),
        turn: 181 + u * (360 * 4 + stop * 3.6 - 181),
        ring: (n) => (n === 'purple' && t > tOh ? W.SKY_D : null),
        hub: ['', ''],
      });
      s += HUD.timedPill(t, 1500, 190, 'One slice away!', tOh, {
        tone: 'dark',
        size: 56,
        out: tWell,
      });
      s += HUD.timedPill(t, 1520, 190, `P(not gold) = ${D.dec(F.not('gold'))}`, tWell, {
        tone: 'sky',
        size: 54,
      });
      s += HUD.timedPill(t, 1620, 390, 'Next: two dice', tNext, { tone: 'brass', size: 52 });
      s += Board.kid(
        t,
        'talia',
        by(t, [
          [0, P('point', 'excited', 25)],
          [tOh, P('stand', 'oops', 25)],
          [tWell, P('shrug', 'laughing', 20)],
          [tNext, P('wave', 'happy', 15)],
        ]),
        { x: 330, y: 935, h: 520, a: -1 },
      );
      return s;
    },
  });
})();
