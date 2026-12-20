// Scene 5, the common mistake: the point in the wrong place. Omar first wrote 425.5 (one decimal
// place, not two); others write 4.255 (three). A number line painted along the pavement, 0 to
// 450 pounds, shows both far from the estimate 40; only 42.55 is close. The cat sets off to walk
// to 425.5 and gives up.
(() => {
  const { ease, prog, mix, clamp } = K;
  const o = D.oranges;
  const big = o.wrong(1),
    small = o.wrong(3);
  const NL = { x0: -1.2, z: -0.9, per: 0.1, max: 450, step: 50 };
  const nx = (v) => NL.x0 + v * NL.per;

  Lesson.add({
    id: 's5',
    lines: [
      'Here is a mistake that many people make.',
      { text: 'At first, Omar wrote four hundred and twenty-five point five.', hold: 0.4 },
      { text: 'Four hundred pounds for a bag of oranges?', hold: 0.8 },
      { text: 'He counted the decimal places in only one number.', hold: 0.4 },
      { text: 'Others go the other way, and write four point two five five.', hold: 0.4 },
      { text: 'Let’s put them all on a number line.', hold: 1.2 },
      { text: 'Our estimate was about forty.', hold: 0.4 },
      { text: 'Four point two five five is much too small.', hold: 0.4 },
      { text: 'And four hundred and twenty-five point five is miles too big.', hold: 1.3 },
      { text: 'Only forty-two point five five is close to forty.', hold: 0.6 },
      'So count the decimal places in both numbers.',
      { text: 'And always check with your estimate.', hold: 1.0 },
    ],
    draw(t, S) {
      const tWrote = S.said('At first'),
        tBag = S.said('Four hundred pounds for'),
        tOnly1 = S.said('He counted'),
        tOthers = S.said('Others go'),
        tLine = S.said('Let’s put them'),
        tEst = S.said('Our estimate'),
        tSmall = S.said('much too small'),
        tBig = S.said('And four hundred'),
        tMiles = S.said('miles too big'),
        tRight = S.said('Only forty-two'),
        tBoth = S.said('So count'),
        tCheck = S.said('And always check');
      // camera: at the stand; up and wide to see the whole line; back down near 0 to 60
      // camera: at the stand; down to the line (0 to 60); along it to 425.5; back
      const kl1 = ease.io(prog(t, tLine - 0.2, 2.2)),
        kw = ease.io(prog(t, tBig - 0.3, 2.2)) * (1 - ease.io(prog(t, tRight - 0.8, 2.0)));
      const near = { pos: [1.0, 2.1, -5.6], tgt: [0.9, 1.35, 2.0] },
        wide = { pos: [-5.5, 3.4, -7.8], tgt: [16, 0.2, 3] },
        low = { pos: [1.9, 2.9, -6.0], tgt: [1.8, 0.55, 0.6] };
      let pos = mix(mix(near.pos, low.pos, kl1), wide.pos, kw),
        tgt = mix(mix(near.tgt, low.tgt, kl1), wide.tgt, kw);
      const C = W3.cam({ pos, tgt, fov: 44, cx: 640 + 150 * kw, cy: 560 });
      const b = Cast.blink(t, 3.0, 0.3);
      let pose;
      if (t < tWrote) pose = { ...Cast.pose('stand'), face: 'happy', blink: b, turn: -20 };
      else if (t < tBag) pose = { ...Cast.pose('present'), face: 'proud', blink: b, turn: -20 };
      else if (t < tOthers) pose = { ...Cast.pose('stand'), face: 'oops', blink: b, headTilt: 8 };
      else if (t < tRight) pose = { ...Cast.pose('shrug'), face: 'confused', blink: b };
      else pose = { ...Cast.pose('thumbsUp'), face: 'happy', blink: b };
      const om = Critters.omar(
        C,
        mix([2.95], [4.9], ease.io(prog(t, tLine, 2)))[0],
        mix([0.6], [1.3], ease.io(prog(t, tLine, 2)))[0],
        pose,
        1.45,
      );
      // the cat: startled by 400 pounds, later walks off towards 425.5 and lies down
      const walk = clamp((t - tMiles - 0.2) / 3.2);
      const cx = mix([-1.45], [nx(40) + 7], ease.io(walk))[0];
      const catState = walk > 0 && walk < 1 ? 'walk' : walk >= 1 ? 'sleep' : 'sit';
      const cat = Cat.at(C, cx, walk > 0 ? NL.z + 0.45 : 0.2, 0.5, t, {
        state: catState,
        puff: t > tBag && t < tOnly1 + 1,
        wide: t > tBag && t < tOnly1 + 1,
        mouth: t > tBag && t < tOnly1 + 1 ? 'O' : null,
      });
      let s = Pl.street(C, t, { trees: kw > 0.01 });
      // the number line on the pavement
      const kl = ease.out(prog(t, tLine, 0.8));
      const flags = [];
      if (kl > 0) {
        s += `<g opacity="${kl.toFixed(2)}">${Pl.tape(C, NL.x0, NL.z, 0.004, NL.per, NL.max, NL.step, { ts: 0.008, fill: '#FFFFFF', half: 0.32 })}</g>`;
        const fk = (a) => ease.back(prog(t, a, 0.6));
        const fs = 1; // flags grow in the wide shot so they stay readable
        flags.push(
          Pl.flag(C, nx(o.est), 0.004, NL.z, 0.95, `about ${o.est}`, fk(tEst), {
            col: '#C9A35B',
            size: 40,
            scale: fs,
          }),
        );
        flags.push(
          Pl.flag(C, nx(Number(small)), 0.004, NL.z - 0.1, 0.6, small, fk(tSmall), {
            col: '#FF8585',
            size: 40,
            scale: fs,
          }),
        );
        flags.push(
          Pl.flag(C, nx(Number(big)), 0.004, NL.z, 1.6, big, fk(tBig), {
            col: '#FF8585',
            size: 40,
            left: true,
            scale: fs,
          }),
        );
        flags.push(
          Pl.flag(C, nx(Number(o.ans)), 0.004, NL.z - 0.1, 0.45, o.ans, fk(tRight), {
            col: '#6EE7B7',
            size: 40,
            scale: fs,
          }),
        );
      }
      s += W3.paint([
        ...Pl.stand(C, t),
        Pl.scale(C, 0.75, 1.95, `${o.b} kg`, 1, t),
        om,
        cat,
        ...flags,
      ]);
      s += Pl.tag(C, -0.9, 2.5, 1.05, `${o.a} pounds`, 'a kilo of oranges', 1, {
        scale: 0.75,
        rot: 3,
      });
      // Omar's wrong answer, before the line comes
      s += HUD.bubble(
        t,
        tWrote + 0.3,
        `${big} pounds`,
        om.head.x - 80,
        om.head.y - 110,
        om.head.x - 10,
        om.head.y,
        { size: 44, out: tOnly1, fill: HUD.C.danger },
      );
      s += HUD.bubble(
        t,
        tBag + 0.4,
        'MRROW?!',
        cat.head.x + 40,
        cat.head.y - 90,
        cat.head.x,
        cat.head.y,
        { size: 42, out: tOnly1 + 0.8 },
      );
      s += HUD.bubble(
        t,
        tMiles + 3.6,
        'Too far…',
        cat.head.x + 20,
        cat.head.y - 80,
        cat.head.x,
        cat.head.y,
        { size: 40, out: tRight - 0.4 },
      );
      // the card
      const g = HUD.C;
      s += HUD.card(t, {
        a: tWrote - 0.2,
        x: 1290,
        y: 36,
        w: 600,
        title: 'Where does the point go?',
        rows: [
          { a: tWrote, size: 40, segs: [[`${o.A} × ${o.B} = ${o.whole}`, g.muted]] },
          {
            a: tWrote + 0.6,
            segs: [
              ['Omar: ', g.muted],
              [big, g.dangerInk],
            ],
            strike: tOnly1 + 1.4,
          },
          { a: tOnly1, size: 34, gap: 8, segs: [['1 place, but the question has 2', g.muted]] },
          {
            a: tOthers + 1.0,
            segs: [
              ['Others: ', g.muted],
              [small, g.dangerInk],
            ],
            strike: tOthers + 2.4,
          },
          { a: tOthers + 1.6, size: 34, gap: 8, segs: [['3 places: also wrong', g.muted]] },
          {
            a: tRight,
            rule: true,
            gap: 26,
            segs: [
              ['Right: ', g.muted],
              [o.ans, g.successInk],
            ],
            ring: tRight + 0.6,
            ringX: HUD.tw('Right: ', 46),
            ringW: HUD.tw(o.ans, 46),
          },
        ],
      });
      s += HUD.timedPill(t, 640, 140, `${big} pounds for oranges?`, tBag, {
        tone: 'red',
        size: 48,
        out: tOthers,
      });
      s += HUD.timedPill(t, 640, 140, 'Count the places in both numbers', tBoth, {
        tone: 'dark',
        size: 44,
        out: tCheck,
      });
      s += HUD.timedPill(t, 640, 140, 'Check with your estimate', tCheck, {
        tone: 'dark',
        size: 44,
      });
      return s;
    },
  });
})();
