// Scene 5, the common mistake (check four, pictures): sales double, so Youssef draws next year's
// cup twice as tall and twice as wide. Its area is 2 x 2 = 4 times as big, so the picture says four
// times. The fix: double only the height, or use two cups of the same size.
(() => {
  const W = Work;
  const { P, by, ink, verdict } = St;
  const PI = D.picture;
  const J = (size, fill = W.INK) => ({ fam: 'Jost', weight: 600, size, fill });
  const w0 = 150,
    h0 = 200,
    base = 780;
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tCheck4 = S.said('Check four'),
        tPoster = S.said('His poster has'),
        tDraws = S.said('he draws next'),
        tHuge = S.said('It looks huge'),
        tArea = S.said('The area of a picture'),
        tTwice = S.said('Twice as tall and twice'),
        tSo = S.said('So sales doubled'),
        tFix = S.said('The fix'),
        tTwo = S.said('or use two cups'),
        tGoes = S.said('Youssef goes with'),
        tLarge = S.said('Yassin asks');
      let s = Board.board(t, { label: 'Check 4: pictures' });
      s += ink(t, Math.min(tCheck4, 0.3), 88, 160, 'The common mistake', J(60));
      const k1 = 1 - W.fadeIn(t, tFix - 0.2, 0.5);
      if (k1 > 0) {
        let a = ink(t, tPoster, 88, 232, "Youssef's poster: one cup for each year", {
          size: 44,
          fill: W.INK2,
        });
        a += Ch.cup(330, base, w0, h0, W.fadeIn(t, tPoster + 0.4, 0.5));
        a += ink(t, tPoster + 0.4, 330, base + 60, 'This year', { anchor: 'middle', ...J(44) });
        const g = K.ease.io(K.prog(t, tDraws + 0.6, 1.4));
        const w1 = w0 * (1 + (PI.w - 1) * g),
          h1 = h0 * (1 + (PI.h - 1) * g);
        a += Ch.cup(820, base, w1, h1, W.fadeIn(t, tDraws, 0.5));
        a += ink(t, tDraws, 820, base + 60, 'Next year: sales × 2', { anchor: 'middle', ...J(44) });
        // the 2 x 2 grid of the small cup's box over the big one
        const kg = W.fadeIn(t, tTwice, 0.6);
        if (kg > 0) {
          const X0 = 820 - w0,
            Y0 = base - 2 * h0;
          for (let r = 0; r < 2; r++)
            for (let c = 0; c < 2; c++) {
              const kk = W.fadeIn(t, tTwice + 0.8 + (r * 2 + c) * 0.5, 0.4);
              if (kk <= 0) continue;
              a += `<g opacity="${kk.toFixed(3)}"><rect x="${X0 + c * w0}" y="${Y0 + r * h0}" width="${w0}" height="${h0}" fill="${W.BRASS}" fill-opacity="0.14" stroke="${W.BRASS_D}" stroke-width="4" stroke-dasharray="10 8"/>`;
              a += HUD.T(X0 + c * w0 + w0 / 2, Y0 + r * h0 + h0 / 2 + 24, String(r * 2 + c + 1), {
                size: 72,
                fill: W.BRASS_D,
              });
              a += '</g>';
            }
        }
        a += ink(t, tHuge, 1240, 400, 'It looks huge.', J(56, W.RED_D));
        a += ink(t, tArea, 1240, 520, 'Area = height × width', J(56));
        a += ink(t, tTwice + 1.2, 1240, 620, `${PI.h} × ${PI.w} = ${PI.area}`, J(80, W.RED_D));
        a += ink(t, tTwice + 1.6, 1240, 690, `times the area`, J(48, W.RED_D));
        a += verdict(t, tSo, 1240, 800, false, `Sales × 2,`, { size: 48 });
        a += ink(t, tSo + 0.6, 1284, 870, `but the picture says × ${PI.area}`, J(44, W.RED_D));
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // the fix: double only the height, or two cups of the same size
      const k2 = W.fadeIn(t, tFix, 0.5);
      if (k2 > 0) {
        let a = ink(t, tFix, 88, 232, 'Fair ways to show "twice as many":', {
          size: 44,
          fill: W.INK2,
        });
        a += Ch.cup(280, base, w0, h0, 1);
        a += Ch.cup(520, base, w0, 2 * h0, W.fadeIn(t, tFix + 0.4, 0.5));
        a += ink(t, tFix + 0.4, 400, base + 60, 'Double the height only', {
          anchor: 'middle',
          ...J(44),
        });
        const kt = W.fadeIn(t, tTwo, 0.5);
        a += `<path d="M 860 280 V 880" stroke="${W.LINE}" stroke-width="3" opacity="${kt.toFixed(3)}"/>`;
        a += Ch.cup(1040, base, w0, h0, kt);
        a += Ch.cup(1340, base, w0, h0, W.fadeIn(t, tTwo + 0.3, 0.5));
        a += Ch.cup(1520, base, w0, h0, W.fadeIn(t, tTwo + 0.6, 0.5));
        a += ink(t, tTwo, 1040, base + 60, 'This year', { anchor: 'middle', ...J(44) });
        a += ink(t, tTwo + 0.3, 1430, base + 60, 'Next year', { anchor: 'middle', ...J(44) });
        if (t > tGoes)
          a += `<rect x="1230" y="${base - h0 - 80}" width="400" height="${h0 + 170}" rx="24" fill="none" stroke="${W.GREEN_D}" stroke-width="5" opacity="${W.fadeIn(t, tGoes).toFixed(3)}"/>`;
        a += verdict(t, tFix + 0.4, 88, 912, true, 'Same width, or same-size pictures', {
          size: 48,
        });
        a += HUD.timedPill(t, 1430, 420, 'Same size. Not large.', tLarge + 1.6, {
          tone: 'dark',
          size: 40,
        });
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      // one small kid at a time
      s += Board.kid(t, 'youssef', P('present', 'proud', -25), {
        x: 1800,
        a: tPoster,
        out: tHuge - 0.2,
      });
      s += Board.kid(t, 'youssef', P('count', 'determined', -25), {
        x: 1790,
        a: tGoes,
        out: tLarge - 0.2,
      });
      s += Board.kid(t, 'yassin', P('shrug', 'happy', -20), { x: 1790, a: tLarge });
      return s;
    },
  });
})();
