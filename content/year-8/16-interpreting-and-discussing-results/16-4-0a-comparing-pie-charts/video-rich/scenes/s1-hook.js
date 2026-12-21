// Scene 1, the hook: the school trip vote. Mohamed must book buses, so he needs numbers, but he
// has two pie charts. Nadeen: the Sokhna sector is bigger for Year 9 (135° against 120°), so
// more Year 9 students want Sokhna. Hana: Year 9 is a smaller year group. A pie chart shows
// proportions, not actual amounts.
(() => {
  const { ease, prog, mix } = K;
  Lesson.add({
    id: 's1',
    lines: [
      'Monday. The student council has the results of the school trip vote.',
      'Year 8 and Year 9 each chose between Ain Sokhna, Alexandria and Fayoum.',
      'Mohamed has to book the buses, so he needs numbers of students.',
      { text: 'What he has is two pie charts.', hold: 0.4 },
      'Nadeen takes one look. The Sokhna sector is bigger for Year 9.',
      { text: 'So more Year 9 students want Sokhna. Book the big bus.', hold: 0.5 },
      { text: 'Hana is not so sure. Year 9 is a much smaller year group.', hold: 0.4 },
      {
        text: 'A pie chart shows proportions, not actual amounts. To compare numbers, you need the totals too.',
        hold: 0.8,
      },
    ],
    draw(t, S) {
      const tBook = S.said('Mohamed has to'),
        tPies = S.said('What he has'),
        tNad = S.said('Nadeen takes'),
        tBig = S.said('Book the big'),
        tHana = S.said('Hana is not'),
        tProp = S.said('A pie chart shows');
      // the opening shot in the classroom (about 5 s), then the board fills the frame
      const SWITCH = 5.2;
      let s = '';
      if (t < SWITCH + 0.6) {
        const k1 = ease.io(prog(t, 0, SWITCH));
        const C = W3.cam({
          pos: mix([-0.4, 1.75, -7.4], [-0.7, 1.65, -6.6], k1),
          tgt: [-0.7, 1.2, 3],
          fov: 42,
          cx: 760,
          cy: 430,
        });
        const R = Pl.classroom(C, t);
        s +=
          R.bg +
          W3.paint([
            ...R.items,
            Kids.at(C, 'hana', -2.2, 0.6, t, {
              ...Cast.pose('stand'),
              face: 'listening',
              turn: 25,
            }),
            Kids.at(C, 'mohamed', -0.8, 0.3, t, {
              ...Kids.holding('clipboard'),
              face: 'determined',
              turn: 15,
            }),
            Kids.at(C, 'nadeen', 0.7, 0.7, t, {
              ...Cast.pose('armsFolded'),
              face: 'listening',
              turn: -25,
            }),
          ]);
      }
      const kb = Board.fi(t, SWITCH, 0.6);
      if (kb > 0) {
        const d0 = Math.max(tPies, SWITCH);
        s += `<g opacity="${kb.toFixed(3)}">${Board.board(t, { label: 'Student council: school trip vote' })}`;
        s += PIE.pie(t, {
          cx: 520,
          cy: 450,
          r: 220,
          fs: 46,
          angles: D.y8.angles,
          at: { draw: d0 + 0.2, labels: tNad },
          title: 'Year 8',
          hl: { i: 0, a: tNad + 1.2, col: Work.INK2 },
        });
        s += PIE.pie(t, {
          cx: 1400,
          cy: 450,
          r: 220,
          fs: 46,
          angles: D.y9.angles,
          at: { draw: d0 + 0.6, labels: tNad },
          title: 'Year 9',
          hl: { i: 0, a: tNad + 1.0, col: Work.RED_D },
        });
        s += PIE.legend(t, { a: d0 + 1.6, names: D.places, x: 600, y: 800, gap: 300 });
        s += `<g opacity="${Work.fadeIn(t, tHana + 1.2).toFixed(3)}">${HUD.T(520, 880, '240 students', { fam: 'Inter', weight: 600, size: 44 })}${HUD.T(1400, 880, '160 students', { fam: 'Inter', weight: 600, size: 44, fill: Work.RED_D })}</g>`;
        s += '</g>';
      }
      s += Board.kid(
        t,
        'mohamed',
        { ...Kids.holding('clipboard'), face: 'determined', turn: 20 },
        { x: 140, a: Math.max(tBook, SWITCH), out: tNad - 0.3 },
      );
      s += Board.kid(
        t,
        'nadeen',
        { ...Cast.pose('point'), face: 'smug', turn: -30 },
        { x: 1790, a: tNad - 0.2, out: tHana + 1.0 },
      );
      s += HUD.bubble(t, tBig - 0.2, 'Book the big bus.', 1560, 640, 1760, 720, {
        size: 44,
        out: tHana + 0.6,
      });
      s += Board.kid(
        t,
        'hana',
        { ...Cast.pose('think'), face: 'thinking', turn: 25 },
        { x: 140, a: tHana },
      );
      s += HUD.banner(t, tProp + 1.4, 'Comparing pie charts', { size: 56, y: 100, x: 1000 });
      return s;
    },
  });
})();
