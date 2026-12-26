// Scene 2, the idea: the biscuits come out as a stack; lift one off, and the next is the same circle.
// So a cylinder is a prism, and its cross-section is a circle. Area of the circle: one biscuit.
// Times the height: the number of biscuits.
(() => {
  const W = Work;
  const { tin: Q } = D;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tCyl = S.said('The tin is'),
        tOut = S.said('Take the biscuits'),
        tLook = S.said('Look at the top'),
        tCirc = S.said('A circle.'),
        tLift = S.said('Lift it'),
        tNext = S.said('The next one'),
        tAnd = S.said('And the next'),
        tKnow = S.said('You know a shape'),
        tPr = S.said('A prism.'),
        tIs = S.said('So is a cylinder'),
        tYes = S.said('Yes'),
        tSame = S.said('It has the same'),
        tCross = S.said('The cross-section is'),
        tArea = S.said('Find the area'),
        tOne = S.said('That tells you'),
        tMul = S.said('Then multiply'),
        tCount = S.said('That counts');
      const u = 52,
        r = Q.r * u,
        n = Q.h,
        y = 860;
      let s = Board.board(t, { label: 'The idea' });
      const out = K.ease.io(K.prog(t, tOut + 0.4, 1.3));
      const x = 430;
      const T = Tin.tin(x, y, r, n * u);
      const rise = Math.sin(Math.PI * out) * 60;
      // the tin slides away and leaves the stack
      const tin = (part) =>
        Tin.grp(
          1 - K.prog(t, tOut + 1.2, 0.5),
          `<g transform="translate(${900 * out},0)">${part}</g>`,
        );
      s += tin(T.back);
      const off = [tLift, tNext + 1.2, tAnd + 0.5];
      const back = K.ease.io(K.prog(t, tKnow - 0.1, 0.8));
      const gone = off.filter((a) => t > a + 0.2).length;
      const sweep = t > tSame && t < tArea ? Math.floor(((t - tSame) / (tArea - tSame)) * n) : -1;
      const count = t > tCount ? Math.floor((t - tCount) / 0.13) : -1;
      s += Tin.stack(x, y - rise * 0.4, r, u, n, {
        at: (i) => {
          const j = n - 1 - i;
          if (j > 2) return {};
          const p = K.ease.io(K.prog(t, off[j], 0.8)) * (1 - back);
          return { dx: 250 * p, dy: -110 * p, k: 1 - K.prog(p, 0.6, 0.4) };
        },
        lit: (i) => {
          if (t > tLook && t < tKnow) return i === n - 1 - gone;
          if (sweep >= 0) return i === n - 1 - sweep;
          if (t > tOne && t < tMul) return i === n - 1;
          return count >= 0 && i <= count;
        },
      });
      s += tin(T.front);
      s += Tin.split;
      const X = 1390;
      s += Tin.pill(t, tCyl + 0.2, X, 250, 'a cylinder', 'dark', 84, tLook - 0.2);
      // the circle seen from above, one for each biscuit looked at
      const disc = (a, cx, rad, end) =>
        Tin.grp(
          K.fade(t, a, 0.4) * (1 - K.fade(t, end, 0.4)),
          `<circle cx="${cx}" cy="430" r="${rad}" fill="#FFE08A" stroke="#7A4A1E" stroke-width="7"/><circle cx="${cx}" cy="430" r="7" fill="${W.INK}"/>`,
        );
      s +=
        disc(tCirc, 1080, 140, tKnow - 0.2) +
        disc(tNext + 0.7, 1390, 140, tKnow - 0.2) +
        disc(tAnd + 0.2, 1700, 140, tKnow - 0.2);
      const C = (a, yy, text, size, col, end) =>
        St.ink(t, a, X, yy, text, { ...Tin.J(size, col), anchor: 'middle', out: end });
      s += C(tCirc, 190, 'From above: a circle', 66, W.INK, tKnow - 0.2);
      s += C(tNext + 0.8, 720, 'the same circle, every time', 66, W.BRASS_D, tKnow - 0.2);
      // a prism the kid knows
      const kp = K.fade(t, tKnow, 0.5) * (1 - K.fade(t, tSame - 0.2, 0.4));
      if (kp > 0) {
        const tri = (dx, dy, fill) =>
          `<polygon points="${1130 + dx},${470 + dy} ${1330 + dx},${470 + dy} ${1230 + dx},${300 + dy}" fill="${fill}" stroke="${Tin.OUT}" stroke-width="5" stroke-linejoin="round"/>`;
        let g = '';
        for (let i = 7; i >= 0; i--) g += tri(i * 42, -i * 16, i === 0 ? '#D9ECF8' : '#A9CFEA');
        s += Tin.grp(kp, g);
      }
      s += C(tPr, 600, 'A prism', 96, W.SKY_D, tSame - 0.2);
      s += C(tIs, 730, 'Is a cylinder a prism?', 66, W.INK, tSame - 0.2);
      s += C(tYes, 860, 'Yes', 110, W.GREEN_D, tSame - 0.2);
      s += C(tSame, 170, 'The same cross-section', 74, W.INK);
      s += C(tSame + 0.8, 262, 'all along its height', 74, W.INK);
      s += C(tCross, 380, 'cross-section: a circle', 74, W.BRASS_D);
      const tile = (a, yy, l1, l2, col) => {
        const k = W.fadeIn(t, a, 0.4);
        return (
          Tin.grp(
            k,
            `<rect x="940" y="${yy}" width="890" height="190" rx="26" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="3"/>` +
              HUD.T(980, yy + 82, l1, { anchor: 'start', ...Tin.J(68, col) }),
          ) + St.ink(t, l2[0], 980, yy + 156, l2[1], Tin.J(56, W.INK2))
        );
      };
      s += tile(tArea, 460, 'Area of the circle', [tOne, 'how much is in one biscuit'], W.BRASS_D);
      s += tile(tMul, 700, '× height', [tCount, 'how many biscuits'], W.SKY_D);
      return s;
    },
  });
})();
