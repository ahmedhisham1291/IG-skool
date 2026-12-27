// Scene 4: which average is best? The ten packets on a number line; mode 30, median 29, mean 31. The
// monster packet pulls the mean; five packets are below the median and five above it.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const X = (v) => 150 + (v - 15) * 35.5,
    Y0 = 770;
  // how many packets with the same value stand under packet i
  const up = (i) => D.crisps.slice(0, i).filter((v) => v === D.crisps[i]).length;
  Lesson.add({
    id: 's4',
    draw(t, S) {
      const tMode = S.said('The mode is thirty'),
        tTw = S.said('It comes twice'),
        tMed = S.said('The median is between'),
        t28 = S.said('Twenty-eight and'),
        t29 = S.said('So the median'),
        tMean = S.said('And the mean'),
        tWhich = S.said('Which one tells'),
        tLook = S.said('Look at the'),
        tHow = S.said('But how many'),
        tThree = S.said('Only three'),
        tPull = S.said('The monster packet'),
        tM2 = S.said('The mode is only'),
        tMid = S.said('The median is in'),
        tBel = S.said('Five packets are'),
        tAbo = S.said('and five are'),
        tBest = S.said('So here'),
        tWhen = S.said('When one value');
      let s = Board.board(t);
      s += `<path d="M 110 ${Y0} H 1810" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>`;
      for (let v = 20; v <= 60; v += 10)
        s +=
          `<path d="M ${X(v)} ${Y0} v 20" stroke="${W.INK}" stroke-width="6"/>` +
          HUD.T(X(v), Y0 + 68, String(v), { size: 46 });
      s += HUD.T(1810, Y0 + 130, 'crisps in the packet', {
        size: 36,
        anchor: 'end',
        fam: 'Inter',
        weight: 500,
        fill: W.INK2,
      });
      D.crisps.forEach((v, i) => {
        const k = K.pop(t, 0.5 + i * 0.12, 0.3);
        if (k <= 0) return;
        let fill;
        if (t < tMed) fill = v === 30 && t > tTw ? '#7FD1B0' : undefined;
        else if (t < tWhich)
          fill = (v === 28 || (v === 30 && !up(i))) && t > t28 ? '#8EC5EE' : undefined;
        else if (t < tM2) fill = v > 30 && t > tThree ? '#F08D7E' : undefined;
        else if (t < tMid) fill = v === 30 ? '#7FD1B0' : undefined;
        else if (t < tWhen)
          fill = v < 29 ? (t > tBel ? '#8EC5EE' : undefined) : t > tAbo ? '#F0A35E' : undefined;
        else fill = v === 60 ? '#F08D7E' : undefined;
        s += Draw.bag(X(v), Y0 - 34 - up(i) * 62, 0.1 * k, null, { small: true, fill });
      });
      // the three averages as flags on the line
      const flag = (v, a, y, dx, txt, tone, col, on) => {
        const k = W.fadeIn(t, a);
        const top = v === 30 ? Y0 - 130 : Y0 - 74;
        return (
          g(
            k * (on ? 1 : 0.35),
            `<path d="M ${X(v)} ${Y0} V ${top} L ${X(v) + dx} ${y + 40}" fill="none" stroke="${col}" stroke-width="7" stroke-linejoin="round"/>`,
          ) + g(on ? 1 : 0.35, HUD.timedPill(t, X(v) + dx, y, txt, a, { tone, size: 54 }))
        );
      };
      const only = (a, b) => t >= a && t < b;
      const quiet = t > tLook;
      s += flag(29, t29, 440, -290, 'median 29', 'sky', W.SKY_D, !quiet || t > tMid);
      s += flag(30, tMode, 310, 0, 'mode 30', 'green', W.GREEN_D, !quiet || only(tM2, tMid));
      s += flag(
        31,
        tMean,
        440,
        290,
        'mean 31',
        'red',
        W.RED_D,
        !quiet || only(tLook, tM2) || t > tWhen,
      );
      // the monster pulls the mean
      const u = K.ease.io(K.prog(t, tPull, 1.2));
      s += g(
        W.fadeIn(t, tPull) * (1 - W.fadeIn(t, tM2 - 0.1)),
        `<path d="M ${X(60) - 40} 640 C ${X(55)} 520 ${X(48)} 460 ${K.lerp(X(58), X(45), u).toFixed(0)} 450" fill="none" stroke="${W.RED_D}" stroke-width="10" stroke-dasharray="20 14"/>` +
          HUD.pill(X(49), 380, 'pulls it up', 1, { ...HUD.tones.red, size: 48 }),
      );
      const pill = (a, out, txt, tone, size = 58, x = 960, y = 120) =>
        HUD.timedPill(t, x, y, txt, a, { tone, size, out });
      s += pill(0.6, tMode - 0.1, 'The other averages', 'dark', 64);
      s += pill(tMode, tTw - 0.1, 'mode: most often', 'dark');
      s += pill(tTw, tMed - 0.1, '30 comes twice', 'green');
      s += pill(tMed, t28 - 0.1, 'between the 5th and the 6th', 'dark');
      s += pill(t28, tMean - 0.1, 'half way between 28 and 30: 29', 'sky');
      s += pill(tMean, tWhich - 0.1, 'mean: 31', 'red');
      s += pill(tWhich, tLook - 0.1, 'Which one shows a normal packet?', 'dark');
      s += pill(tLook, tHow - 0.1, 'the mean: 31', 'red');
      s += pill(tHow, tThree - 0.1, 'How many have 31 or more?', 'dark');
      s += pill(tThree, tPull - 0.1, 'only 3 of 10', 'red', 66);
      s += pill(tPull, tM2 - 0.1, 'the monster pulls the mean up', 'red');
      s += pill(tM2, tMid - 0.1, 'the mode: only 2 of 10', 'green');
      s += pill(tMid, tBest - 0.1, 'the median is in the middle', 'sky');
      s += pill(tBel, tWhen - 0.1, '5 below', 'sky', 56, X(21), 610);
      s += pill(tAbo, tWhen - 0.1, '5 above', 'brass', 56, X(47), 610);
      s += pill(tBest, tWhen - 0.1, 'Here, the median is the best', 'green', 66);
      s += pill(tWhen, null, 'one very different value: careful with the mean', 'red', 52);
      s += Board.kid(
        t,
        'yassir',
        by(t, [
          [0, P('think', 'thinking', 15)],
          [tWhich, P('think', 'puzzled', 15)],
          [tBest, P('cheer', 'happy', 10)],
          [tWhen, P('pointUp', 'explaining', 10)],
        ]),
        { x: 1740, a: 0.4, h: 260, y: 520 },
      );
      return s;
    },
  });
})();
