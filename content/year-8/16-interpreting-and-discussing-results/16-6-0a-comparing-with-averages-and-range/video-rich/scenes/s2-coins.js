// Scene 2, the idea: five towers of coins. Three coins move from the tall towers to the short ones, and
// every tower is 13: the mean. The short way: 65 / 5 = 13.
(() => {
  const W = Work;
  const { P, by, g } = St;
  const H = 34,
    WD = 150,
    Y = 830;
  const X = (i) => 190 + i * 195;
  Lesson.add({
    id: 's2',
    draw(t, S) {
      const tCoin = S.said('One coin'),
        tHere = S.said('Here are'),
        n = [
          S.said('Twelve coins'),
          S.said('Fifteen'),
          S.said('Twelve Fourteen'),
          S.said('Fourteen'),
          S.said('Twelve The'),
        ],
        tNot = S.said('The towers are'),
        tShare = S.said('Now share'),
        mv = [S.said('Take some'), S.said('and give them'), S.said('Keep going')],
        tLook = S.said('Look'),
        t13 = S.said('Every tower has'),
        tMean = S.said('That number'),
        tTell = S.said('It tells us'),
        tNo = S.said('You do not'),
        tPile = S.said('Put all'),
        t65 = S.said('Sixty-five coins'),
        tSh = S.said('Then share'),
        tDiv = S.said('Sixty-five divided'),
        tIs = S.said('is thirteen', tDiv),
        tSo = S.said('So for'),
        tAdd = S.said('add up all'),
        tThen = S.said('then divide');
      let s = Board.board(t);
      s += HUD.timedPill(t, 960, 420, '1 coin = 1 point', tCoin, {
        tone: 'brass',
        size: 84,
        out: tHere - 0.1,
      });
      s += g((1 - W.fadeIn(t, tHere - 0.1)) * W.fadeIn(t, tCoin), Draw.coin(960, 620, 260, 58));
      s += g(
        W.fadeIn(t, tHere),
        `<path d="M 80 ${Y + 3} H 1080" stroke="${W.INK}" stroke-width="7" stroke-linecap="round"/>`,
      );
      // towers: heights now, with the coins in flight
      const now = [...D.hadeer];
      const fly = [];
      D.moves.forEach(([a, b], k) => {
        const u = K.ease.io(K.prog(t, mv[k], 1.1));
        if (u <= 0) return;
        now[a] -= 1;
        if (u < 1) {
          const y0 = Y - now[a] * H,
            y1 = Y - now[b] * H;
          fly.push(
            Draw.coin(
              K.lerp(X(a), X(b), u),
              K.lerp(y0, y1, u) - 90 * Math.sin(Math.PI * u),
              WD,
              H,
              '#5FC79B',
            ),
          );
        } else now[b] += 1;
      });
      const moved = mv.filter((a) => t > a + 1.1).length;
      const pile = W.fadeIn(t, tPile, 0.8);
      const back = W.fadeIn(t, tIs, 0.8);
      D.hadeer.forEach((v, i) => {
        const up = K.ease.out(K.prog(t, n[i] - 0.1, 0.7));
        const show = Math.round(up * now[i]);
        s += g(
          Math.max(1 - pile, back),
          Draw.tower(X(i), Y, show, WD, H, (c) =>
            moved === 3 && t > t13 && t < tNo && c === 12 ? '#5FC79B' : undefined,
          ) +
            g(
              t > t13 ? 1 : W.fadeIn(t, n[i] + 0.2) * (1 - W.fadeIn(t, mv[0] - 0.2)),
              HUD.T(X(i), Y + 74, String(t > t13 ? 13 : v), {
                size: 60,
                fill: t > t13 ? W.GREEN_D : W.INK,
              }),
            ),
        );
      });
      s += fly.join('');
      // the line on which all the towers end
      s += g(
        W.fadeIn(t, tLook) * (1 - pile + back * pile),
        `<path d="M 80 ${Y - 13 * H} H 1080" stroke="${W.GREEN_D}" stroke-width="8" stroke-dasharray="22 14"/>`,
      );
      // one big pile of 65 coins
      s += g(pile * (1 - back), Draw.pile(580, Y, D.pileH));
      const PX = 1480;
      const pill = (a, out, y, txt, tone, size = 56) =>
        HUD.timedPill(t, PX, y, txt, a, { tone, size, out });
      s += pill(tHere, tNot - 0.1, 140, 'Hadeer’s 5 games', 'dark', 60);
      s += pill(tNot, tShare - 0.1, 140, 'not the same height', 'red');
      s += pill(tShare, tLook - 0.1, 140, 'share the coins', 'brass', 62);
      s += pill(tLook, tNo - 0.1, 140, 'all the same!', 'green', 62);
      s += pill(tMean, tNo - 0.1, 290, 'the mean = 13', 'green', 76);
      s += pill(tTell, tNo - 0.1, 450, 'points in one game, if all are the same', 'brass', 36);
      s += pill(tNo, tPile - 0.1, 140, 'the short way', 'dark', 62);
      s += pill(tPile, tSo - 0.1, 140, 'one big pile', 'brass', 62);
      s += pill(t65, tSo - 0.1, 280, '65 coins', 'sky', 66);
      s += pill(tSh, tDiv - 0.1, 420, 'share between 5 games', 'brass', 48);
      s += pill(tDiv, tIs - 0.1, 420, '65 ÷ 5', 'sky', 72);
      s += pill(tIs, tSo - 0.1, 420, '65 ÷ 5 = 13', 'green', 72);
      s += pill(tSo, null, 130, 'the mean', 'dark', 72);
      s += pill(tAdd, null, 285, '1. add up all the values', 'brass', 52);
      s += pill(tThen, null, 420, '2. divide by how many', 'brass', 52);
      s += Board.kid(
        t,
        'hadeer',
        by(t, [
          [0, P('point', 'happy', -20)],
          [tShare, P('point', 'determined', -20)],
          [tLook, P('cheer', 'happy', -10)],
          [tMean, P('point', 'explaining', -20)],
        ]),
        { x: 1620, a: 0.4, h: 330 },
      );
      return s;
    },
  });
})();
