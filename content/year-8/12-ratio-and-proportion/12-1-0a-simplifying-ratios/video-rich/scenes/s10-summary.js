// Scene 10, summary: the rule, stages, every number, the order; the party bags; and one bag open.
(() => {
  const { party } = D;
  const { P, by } = Party;
  const W = Work;
  Lesson.add({
    id: 's10',
    draw(t, S) {
      const l1 = S.said('To simplify a ratio'),
        l2 = S.said('Cannot see it'),
        l3 = S.said('Two numbers or three'),
        l4 = S.said('And keep the order'),
        tBags = S.said('Remember the party'),
        tNext = S.said('Next time'),
        tOh = S.said('Oh');
      let s = Board.board(t, { label: "Let's sum up" });
      const row = (a, i, big, small) => {
        const y = 200 + i * 118;
        const k = W.fadeIn(t, a, 0.4);
        if (k <= 0) return '';
        return `<g opacity="${k.toFixed(3)}"><circle cx="126" cy="${y - 18}" r="34" fill="${W.INK}"/>${HUD.T(126, y - 3, String(i + 1), { size: 44, fill: '#fff' })}${HUD.T(190, y, big, { anchor: 'start', size: 54 })}${HUD.T(190, y + 46, small, { anchor: 'start', size: 34, fam: 'Inter', weight: 500, fill: W.INK2 })}</g>`;
      };
      s += row(l1, 0, 'Divide by the highest common factor', '18 : 24 = 3 : 4');
      s += row(l2, 1, 'Cannot see it? Go in stages', 'until you cannot divide any more');
      s += row(l3, 2, 'Every number gets the same division', 'two numbers or three');
      s += row(l4, 3, 'Keep the order of the words', 'white to red is not red to white');
      s += Party.grid(
        t,
        tBags,
        { x: 90, y: 620, w: 1240, h: 300 },
        party.h,
        party.names,
        party.out,
        { per: 6, size: 60 },
      );
      s += HUD.timedPill(t, 1540, 200, 'Every bag the same', tBags, { size: 48, tone: 'green' });
      s += HUD.timedPill(t, 1540, 300, 'Nothing left over', tBags + 1.6, {
        size: 48,
        tone: 'green',
      });
      s += HUD.timedPill(t, 1540, 420, 'Next: 4 m : 80 cm', tNext, { size: 48, tone: 'brass' });
      const ko = K.pop(t, tOh, 0.5);
      if (ko > 0) {
        s += Party.bag(1720, 700, 190, 190, { op: Math.min(1, ko), fill: '#F3E8D6' });
        s += [
          [1600, 890, 'chocolates'],
          [1660, 640, 'toffees'],
          [1780, 620, 'chocolates'],
          [1590, 780, 'toffees'],
        ]
          .map(([x, y, kd]) =>
            Party.thing(kd, 1720 + (x - 1720) * ko, 700 + (y - 700) * ko, 30, Math.min(1, ko)),
          )
          .join('');
      }
      s += Board.kid(
        t,
        'layla',
        by(t, [
          [0, P('present', 'happy', -20)],
          [tNext, P('stand', 'happy', -10)],
          [tOh, P('shrug', 'surprised', 30)],
        ]),
        { x: 1450, a: tBags, h: 300 },
      );
      return s;
    },
  });
})();
