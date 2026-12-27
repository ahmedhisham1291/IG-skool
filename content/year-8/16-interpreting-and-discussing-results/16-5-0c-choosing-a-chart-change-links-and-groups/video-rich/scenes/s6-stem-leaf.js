// Scene 6, slide four: twelve quiz scores. A box would hide the numbers, so every score is split into
// stem and leaf; 18, 23, 27, 27 go in slowly, then the rest; the key; the thirties are the longest row.
(() => {
  const W = Work;
  const { P, H, by, ink, g } = St;
  const SX = 330,
    SY = 330,
    RH = 120;
  Lesson.add({
    id: 's6',
    draw(t, S) {
      const tT = S.said('Twelve students'),
        tSee = S.said('The teacher wants'),
        tBox = S.said('Can we use'),
        tNo = S.said('No A box'),
        tHide = S.said('A box hides'),
        tSo = S.said('So we use'),
        tSplit = S.said('Split every'),
        tStem = S.said('The tens are'),
        tLeaf = S.said('The units are'),
        tSm = S.said('Start with'),
        first = [
          S.said('leaf eight'),
          S.said('leaf three'),
          S.said('leaf seven twice'),
          S.said('twice'),
        ],
        say = [S.said('Eighteen'), S.said('Twenty-three Stem'), S.said('Twenty-seven and')],
        tKeep = S.said('Keep going'),
        tKey = S.said('Now write the key'),
        tK2 = S.said('Stem two leaf seven means'),
        tRead = S.said('Now read'),
        tLong = S.said('And the longest'),
        tThis = S.said('This is a stem-and-leaf'),
        tJob = S.said('Its job is'),
        tNeed = S.said('And it always');
      let s = Board.board(t);
      s += HUD.timedPill(t, 730, 90, '4. Every single score?', tSee, { tone: 'dark', size: 60 });
      // the scores as a list
      s += g(
        W.fadeIn(t, tT) * (1 - W.fadeIn(t, tSo - 0.1, 0.4)),
        D.scores
          .map((v, i) =>
            HUD.T(330 + (i % 4) * 230, 330 + Math.floor(i / 4) * 170, String(v), { size: 100 }),
          )
          .join('') +
          g(
            W.fadeIn(t, tBox),
            `<rect x="200" y="200" width="950" height="${520}" rx="20" fill="#F0D48F" opacity="${(0.92 * W.fadeIn(t, tHide)).toFixed(2)}"/><path d="M 200 200 V 720 H 1150 V 200" fill="none" stroke="${W.BRASS_D}" stroke-width="12"/>`,
          ) +
          g(W.fadeIn(t, tHide), HUD.T(675, 520, '?', { size: 260, fill: W.RED_D })),
      );
      // one score splits into its two parts
      const split = W.fadeIn(t, tSplit) * (1 - W.fadeIn(t, tSm - 0.1, 0.4));
      const d = 90 * K.ease.io(K.prog(t, tSplit + 0.4, 0.9));
      s += g(
        split,
        `<rect x="${500 - d}" y="330" width="200" height="260" rx="18" fill="#FFFFFF" stroke="${W.INK}" stroke-width="6"/><rect x="${700 + d}" y="330" width="200" height="260" rx="18" fill="#E8F2FA" stroke="${W.INK}" stroke-width="6"/>` +
          HUD.T(600 - d, 530, '3', { size: 200 }) +
          HUD.T(800 + d, 530, '4', { size: 200, fill: W.SKY_D }) +
          g(W.fadeIn(t, tStem), HUD.T(600 - d, 680, 'tens = stem', { size: 58 })) +
          g(W.fadeIn(t, tLeaf), HUD.T(800 + d, 680, 'units = leaf', { size: 58, fill: W.SKY_D })),
      );
      const at = D.scores.map((_, i) => (i < 4 ? first[i] : tKeep + 0.3 + (i - 4) * 0.33));
      s += g(
        W.fadeIn(t, tSm),
        StemLeaf(SX, SY, RH, {
          leaf: (i) => W.fadeIn(t, at[i]),
          hi: t > tLong && t < tThis ? 2 : -1,
          hot: (i) => t > tK2 && t < tRead && (i === 2 || i === 3),
          w: 800,
        }) +
          ink(t, tSm, SX, 215, 'stem', { size: 42, anchor: 'middle', fill: W.INK2 }) +
          ink(t, tSm, SX + 170, 215, 'leaf', { size: 42, anchor: 'middle', fill: W.SKY_D }),
      );
      s += g(
        W.fadeIn(t, tKey),
        `<rect x="250" y="800" width="850" height="96" rx="20" fill="#FBF4E6" stroke="${W.BRASS_D}" stroke-width="5"/>` +
          HUD.T(675, 865, t < tK2 ? 'Key:' : 'Key: 2 | 7 means 27 marks', { size: 60 }),
      );
      const PX = 1500;
      const pill = (a, out, y, txt, tone, size = 54) =>
        HUD.timedPill(t, PX, y, txt, a, { tone, size, out });
      s += pill(tT, tBox - 0.1, 240, '12 scores out of 50', 'sky', 56);
      s += pill(tSee, tBox - 0.1, 370, 'every score + the shape', 'brass', 52);
      s += pill(tBox, tNo - 0.1, 240, 'a box?', 'dark', 72);
      s += pill(tNo, tSo - 0.1, 240, 'No!', 'red', 84);
      s += pill(tHide, tSo - 0.1, 390, 'it hides the numbers', 'red', 54);
      s += pill(tSo, tSplit - 0.1, 240, 'keep every number', 'green', 60);
      s += pill(tSplit, tSm - 0.1, 240, 'Split every score', 'dark', 60);
      s += pill(tSm, tKey - 0.1, 200, 'smallest first', 'dark', 58);
      ['18 = 1 | 8', '23 = 2 | 3', '27 = 2 | 7, twice'].forEach((x, i) => {
        s += ink(t, say[i], PX, 340 + i * 86, x, {
          j: 1,
          size: 62,
          anchor: 'middle',
          out: tKey - 0.1,
        });
      });
      s += pill(tKey, tRead - 0.1, 240, 'Write the key', 'dark', 62);
      s += pill(tRead, tThis - 0.1, 240, 'we see every score', 'green', 56);
      s += pill(tLong, tThis - 0.1, 370, 'longest row: the thirties', 'brass', 50);
      s += pill(tThis, null, 240, 'Stem-and-leaf diagram', 'dark', 56);
      s += pill(tJob, null, 370, 'keeps every value', 'brass', 58);
      s += pill(tNeed, null, 490, 'always needs a key', 'red', 54);
      s += Board.kid(
        t,
        'hussein',
        by(t, [
          [0, P('think', 'thinking', -15)],
          [tSm, H('pencil', 'determined', -15)],
          [tRead, P('point', 'happy', -15)],
        ]),
        { x: 1730, a: tT, h: 270 },
      );
      return s;
    },
  });
})();
