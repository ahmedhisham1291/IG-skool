// Scene 2, the idea: tear the card. 23 is two tens and three units: the 2 is a hook on the wall, the 3
// hangs on it. The hook is the stem, the hanging part is the leaf. 7 hangs alone on hook 0.
(() => {
  const W = Work;
  const { P, H, by, g } = St;
  const HX = 230,
    Y = (stem) => [150, 0, 380, 0, 610][stem] + 40,
    LX = (c) => HX + 160 + c * 120;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const c1 = S.said('Take the first'),
        tear1 = S.said('Tear it'),
        tTens = S.said('Two tens and'),
        tHook1 = S.said('The two is a'),
        tHang1 = S.said('The three hangs'),
        c2 = S.said('Next card'),
        tHook2 = S.said('The four is'),
        tHang2 = S.said('and the one hangs'),
        c3 = S.said('Now look at'),
        tAgain = S.said('Two tens again'),
        tHave = S.said('We already'),
        tHang3 = S.said('So the eight'),
        tStem = S.said('The hook is called'),
        tLeaf = S.said('The part that'),
        tName = S.said('And together'),
        c4 = S.said("What about Ahmed's"),
        tNo = S.said('It has no tens'),
        tZero = S.said('So its hook'),
        tHang4 = S.said('and seven is'),
        tAlone = S.said('Seven hangs');
      let s = Board.board(t);
      s += Draw.wall(80, 70, 1050, 830);
      const CX = 1500,
        CY = 330;
      // one card's life: shown, torn, then its halves fly to the hook and the leaf place
      const card = (a, b, inAt, tear, hookAt, hangAt, stem, col, oldHook) => {
        if (t < inAt) return '';
        const done1 = K.ease.io(K.prog(t, hookAt, 0.9)),
          done2 = K.ease.io(K.prog(t, hangAt, 0.9));
        const gap = 46 * K.ease.io(K.prog(t, tear, 0.6));
        let q = '';
        if (t < Math.min(hookAt, hangAt))
          q += g(
            W.fadeIn(t, inAt, 0.3),
            gap > 0
              ? Draw.torn(CX, CY, 2, a, b, gap)
              : Draw.card(CX, CY, 2, `${a === 0 && gap === 0 ? '' : a}${b}`),
          );
        if (t >= hookAt && !oldHook)
          q += Draw.hook(
            K.lerp(CX - 100, HX, done1),
            K.lerp(CY, Y(stem), done1),
            K.lerp(1.7, 1, done1),
            a,
            40 + 460 * done1,
          );
        const off = t >= hookAt && t < hangAt;
        if (off) q += Draw.leaf(CX + 100, CY + 20, 1.7, b);
        if (t >= hangAt) {
          const sway =
            9 *
            Math.exp(-(t - hangAt - 0.9) * 1.6) *
            Math.sin((t - hangAt) * 7) *
            (t > hangAt + 0.9 ? 1 : 0);
          q += Draw.leaf(
            K.lerp(CX + 100, LX(col), done2),
            K.lerp(CY + 20, Y(stem) + 36, done2),
            K.lerp(1.7, 1, done2),
            b,
            sway,
          );
        }
        return q;
      };
      s += card(2, 3, c1 + 0.2, tear1, tHook1, tHang1, 2, 0);
      s += card(4, 1, c2, c2 + 0.9, tHook2, tHang2, 4, 0);
      s += card(2, 8, c3, tAgain, tHave, tHang3, 2, 1, true);
      s += card(0, 7, c4, tNo + 0.2, tZero, tHang4, 0, 0);
      const ringHook =
        W.fadeIn(t, tHave) * (1 - W.fadeIn(t, tHang3 + 0.8)) +
        W.fadeIn(t, tStem) * (1 - W.fadeIn(t, tLeaf - 0.1));
      s += g(
        Math.min(1, ringHook),
        `<rect x="${HX - 84}" y="${Y(2) - 70}" width="168" height="140" rx="26" fill="none" stroke="${W.BRASS}" stroke-width="9"/>`,
      );
      s += g(
        W.fadeIn(t, tLeaf) * (1 - W.fadeIn(t, tName - 0.1)),
        `<rect x="${LX(0) - 62}" y="${Y(2) - 30}" width="244" height="150" rx="26" fill="none" stroke="${W.SKY_D}" stroke-width="9"/>`,
      );
      const pill = (a, out, y, txt, tone, size = 56) =>
        HUD.timedPill(t, 1500, y, txt, a, { tone, size, out });
      s += pill(tTens, tHook1 - 0.1, 540, '2 tens and 3 units', 'brass');
      s += pill(tAgain, tHave - 0.1, 540, '2 tens again', 'brass');
      s += pill(tHave, tStem - 0.1, 540, 'we have that hook!', 'green');
      s += pill(tStem, c4 - 0.1, 160, 'hook = stem', 'brass', 72);
      s += pill(tLeaf, c4 - 0.1, 310, 'what hangs = leaf', 'sky', 66);
      s += pill(tName, c4 - 0.1, 460, 'Stem-and-leaf diagram', 'dark', 60);
      s += pill(tNo, tAlone - 0.1, 540, 'no tens: hook 0', 'red');
      s += pill(tAlone, null, 330, '7 is on hook 0', 'dark', 70);
      s += Board.kid(
        t,
        t < c4 ? 'talia' : 'ahmed',
        by(t, [
          [0, P('explain', 'happy', -15)],
          [tHook1, P('point', 'happy', -20)],
          [c4, P('stand', 'puzzled', -15)],
          [tAlone, P('shrug', 'happy', -15)],
        ]),
        { x: 1700, a: 0.4, h: 320 },
      );
      return s;
    },
  });
})();
