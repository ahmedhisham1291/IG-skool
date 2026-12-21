// Scene 5, the common mistake (check four, pictures): sales double, so Youssef draws next year's
// cup twice as tall and twice as wide. Its area is 2 x 2 = 4 times as big, so the picture says four
// times. The fix: double only the height, or use two cups of the same size.
(() => {
  const W = Work;
  const { P, by, ink, verdict } = St;
  const PI = D.picture;
  // A cup of juice with its bottom centre at (x, y), w wide and h tall.
  function cup(x, y, w, h, k = 1) {
    if (k <= 0) return '';
    const b = w * 0.78;
    let s = `<g opacity="${k.toFixed(3)}">`;
    s += `<path d="M ${x + w * 0.18} ${y - h * 0.95} L ${x + w * 0.42} ${y - h * 1.12}" stroke="${W.INK}" stroke-width="${Math.max(3, w * 0.06)}" stroke-linecap="round"/>`;
    s += `<path d="M ${x - w / 2} ${y - h} L ${x + w / 2} ${y - h} L ${x + b / 2} ${y} L ${x - b / 2} ${y} Z" fill="#FFFFFF" stroke="${W.INK}" stroke-width="3"/>`;
    s += `<path d="M ${x - w * 0.46} ${y - h * 0.78} L ${x + w * 0.46} ${y - h * 0.78} L ${x + b / 2 - 2} ${y - 2} L ${x - b / 2 + 2} ${y - 2} Z" fill="#E8A33D"/>`;
    s += `<path d="M ${x - w / 2} ${y - h} L ${x + w / 2} ${y - h} L ${x + b / 2} ${y} L ${x - b / 2} ${y} Z" fill="none" stroke="${W.INK}" stroke-width="3"/>`;
    return s + '</g>';
  }
  Lesson.add({
    id: 's5',
    draw(t, S) {
      const tCheck4 = S.said('Check four'),
        tNext = S.said('Next year, Youssef'),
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
      const poses = {
        layla: by(t, [
          [0, P('armsFolded', 'listening', 15)],
          [tHuge, P('handsOnHips', 'deadpan', 15)],
          [tArea, P('present', 'explaining', 55)],
          [tFix, P('stand', 'listening', 15)],
          [tLarge, P('armsFolded', 'deadpan', 40)],
        ]),
        yassin: by(t, [
          [0, P('stand', 'listening', 10)],
          [tHuge, P('handsOnHips', 'smug', 10)],
          [tSo, P('think', 'thinking', 10)],
          [tLarge, P('shrug', 'happy', 10)],
        ]),
        youssef: by(t, [
          [0, P('stand', 'determined', -20)],
          [tPoster, P('present', 'proud', -55)],
          [tSo, P('stand', 'oops', -20)],
          [tGoes, P('count', 'determined', -20)],
          [tLarge, P('stand', 'deadpan', -20)],
        ]),
      };
      let s = St.room(t, S, poses, { from: [-0.6, 1.45, -4.8], to: [-0.5, 1.4, -4.4] });
      s += W.sheet(1020, 40, 840, 880, W.fadeIn(t, 0.2, 0.5));
      s += W.head(1060, 96, 'Check 4: pictures', 'Common mistake', W.fadeIn(t, tCheck4, 0.4), {
        size: 40,
      });
      const k1 = 1 - W.fadeIn(t, tFix - 0.2, 0.5);
      const w0 = 110,
        h0 = 150,
        base = 700;
      if (k1 > 0) {
        let a = ink(t, tPoster, 1060, 200, "Youssef's poster: one cup for each year", {
          size: 26,
          fill: W.INK2,
        });
        a += cup(1200, base, w0, h0, W.fadeIn(t, tPoster + 0.4, 0.5));
        a += ink(t, tPoster + 0.4, 1200, base + 40, 'This year', {
          anchor: 'middle',
          size: 24,
          weight: 600,
        });
        const g = K.ease.io(K.prog(t, tDraws + 0.6, 1.4));
        const w1 = w0 * (1 + (PI.w - 1) * g),
          h1 = h0 * (1 + (PI.h - 1) * g);
        a += cup(1560, base, w1, h1, W.fadeIn(t, tDraws, 0.5));
        a += ink(t, tDraws, 1560, base + 40, 'Next year: sales × 2', {
          anchor: 'middle',
          size: 24,
          weight: 600,
        });
        // the 2 x 2 grid of small cups' boxes over the big one
        const kg = W.fadeIn(t, tTwice, 0.6);
        if (kg > 0) {
          const X0 = 1560 - w0,
            Y0 = base - 2 * h0;
          let gsv = '';
          for (let r = 0; r < 2; r++)
            for (let c = 0; c < 2; c++) {
              const kk = W.fadeIn(t, tTwice + 0.8 + (r * 2 + c) * 0.5, 0.4);
              gsv += `<rect x="${X0 + c * w0}" y="${Y0 + r * h0}" width="${w0}" height="${h0}" fill="${W.BRASS}" fill-opacity="${(0.12 * kk).toFixed(3)}" stroke="${W.BRASS_D}" stroke-width="3" stroke-dasharray="8 6" opacity="${kk.toFixed(3)}"/>`;
              gsv += `<g opacity="${kk.toFixed(3)}">${HUD.T(X0 + c * w0 + w0 / 2, Y0 + r * h0 + h0 / 2 + 14, String(r * 2 + c + 1), { size: 44, fill: W.BRASS_D })}</g>`;
            }
          a += `<g opacity="${kg.toFixed(3)}">${gsv}</g>`;
        }
        a += ink(t, tArea, 1060, 800, 'Area = height × width', {
          fam: 'Jost',
          weight: 600,
          size: 34,
        });
        a += ink(t, tTwice + 1.2, 1460, 800, `${PI.h} × ${PI.w} = ${PI.area} times the area`, {
          fam: 'Jost',
          weight: 600,
          size: 34,
          fill: W.RED_D,
        });
        a += verdict(t, tSo, 1060, 870, false, `Sales × 2, but the picture says × ${PI.area}`, {
          size: 30,
        });
        s += `<g opacity="${k1.toFixed(3)}">${a}</g>`;
      }
      // the fix: double only the height, or two cups of the same size
      const k2 = W.fadeIn(t, tFix, 0.5);
      if (k2 > 0) {
        let a = ink(t, tFix, 1060, 200, 'Fair ways to show "twice as many":', {
          size: 26,
          fill: W.INK2,
        });
        a += cup(1150, base, w0, h0, 1);
        a += cup(1300, base, w0, 2 * h0, W.fadeIn(t, tFix + 0.4, 0.5));
        a += ink(t, tFix + 0.4, 1225, base + 40, 'double the height only', {
          anchor: 'middle',
          size: 24,
          weight: 600,
        });
        const kt = W.fadeIn(t, tTwo, 0.5);
        a += `<path d="M 1440 260 V 760" stroke="${W.LINE}" stroke-width="2" opacity="${kt.toFixed(3)}"/>`;
        a += cup(1520, base, w0, h0, kt);
        a += cup(1660, base, w0, h0, W.fadeIn(t, tTwo + 0.3, 0.5));
        a += cup(1780, base, w0, h0, W.fadeIn(t, tTwo + 0.6, 0.5));
        a += ink(t, tTwo, 1520, base + 40, 'This year', {
          anchor: 'middle',
          size: 24,
          weight: 600,
        });
        a += ink(t, tTwo + 0.3, 1720, base + 40, 'Next year', {
          anchor: 'middle',
          size: 24,
          weight: 600,
        });
        if (t > tGoes)
          a += `<rect x="1450" y="${base - h0 - 60}" width="400" height="${h0 + 130}" rx="18" fill="none" stroke="${W.GREEN_D}" stroke-width="4" opacity="${W.fadeIn(t, tGoes).toFixed(3)}"/>`;
        a += verdict(t, tFix + 0.4, 1060, 870, true, 'Same width, or same-size pictures', {
          size: 30,
        });
        a += HUD.timedPill(t, 1440, 300, 'Same size. Not large.', tLarge + 1.6, {
          tone: 'dark',
          size: 28,
        });
        s += `<g opacity="${k2.toFixed(3)}">${a}</g>`;
      }
      return s;
    },
  });
})();
