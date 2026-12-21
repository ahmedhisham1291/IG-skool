// Scene 1, the hook: break on the pitch. Ziad (a name in the league chat, not a drawn kid) posts
// thirty goal counts as a list; the three kids glance and scroll on. Then he posts the same
// numbers as a frequency diagram, built bar by bar, and they actually look. What a frequency
// diagram shows: how often values occur; the height of each bar is the frequency of its class.
(() => {
  const { ease, prog, mix, fade } = K;
  const W = Work;
  const { C, text, show, line } = Kit;
  const G = D.goals;
  const SX = 1020,
    SY = 50,
    SW = 840,
    SH = 840;
  const chart = Chart({
    x: 1190,
    y: 770,
    w: 600,
    h: 290,
    max: 12,
    tick: 4,
    n: 4,
    mode: 'gaps',
    labels: G.classes.map(([a, b]) => `${a}–${b}`),
    tickSize: 24,
    labelSize: 26,
    valueSize: 28,
    xTitle: 'Number of goals',
    yTitle: 'Frequency',
  });
  const avatar = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="24" fill="${C.skyDeep}"/>` +
    text(x, y + 9, 'Z', { size: 28, weight: 600, fill: '#FFFFFF' });

  Lesson.add({
    id: 's1',
    draw(t, S) {
      const tPlayers = S.said('Thirty players'),
        tPosts = S.said('He posts'),
        tNobody = S.said('Nobody reads'),
        tHides = S.said('A list hides'),
        tDraws = S.said('draws a frequency'),
        tShows = S.said('A frequency diagram shows'),
        tHeight = S.said('The height'),
        tClass = S.said('of its class');
      const k1 = ease.io(prog(t, 0, S.dur));
      const Cm = W3.cam({
        pos: mix([-0.4, 1.8, -8.4], [-0.8, 1.55, -6.8], k1),
        tgt: [-0.9, 1.15, 2],
        fov: 40,
        cx: 520,
        cy: 520,
      });
      const P = Pl.pitch(Cm, t, { benchZ: 1.8, ballX: 1.6, ballZ: 0.4 });
      // Youssef walks in; everyone gets the chat on their phone
      const yw = Kids.walk('youssef', t, 0.4, 1.8, -0.9, 0.85);
      const ph = Kids.holding('phone');
      const looking = t >= tPosts && t < tNobody + 0.4;
      const bored = t >= tNobody + 0.4 && t < tDraws + 0.3;
      const yPose = yw.pose
        ? { ...yw.pose, face: 'listening' }
        : looking
          ? { ...ph, face: 'thinking', turn: 10, headTilt: 8 }
          : bored
            ? { ...Cast.pose('shrug'), face: 'deadpan', turn: 15 }
            : t < tShows
              ? { ...ph, face: 'surprised', turn: 10, headTilt: 6 }
              : { ...Cast.pose('point'), face: 'explaining', turn: 35 };
      const hPose =
        t < tPosts
          ? { ...Cast.pose('armsFolded'), face: 'listening', turn: 30 }
          : looking
            ? { ...ph, face: 'listening', turn: 25, headTilt: 6 }
            : bored
              ? { ...ph, face: 'tired', turn: 25, headTilt: 10 }
              : { ...ph, face: 'happy', turn: 25, headTilt: 6 };
      const ePose =
        t < tPosts
          ? { ...Cast.pose('handsOnHips'), face: 'happy', turn: -25 }
          : looking
            ? { ...ph, face: 'deadpan', turn: -30, headTilt: 6 }
            : bored
              ? { ...Cast.pose('armsFolded'), face: 'deadpan', turn: -35 }
              : { ...ph, face: 'smug', turn: -30, headTilt: 6 };
      let s =
        P.bg +
        W3.paint([
          ...P.items,
          Kids.at(Cm, 'hadeer', -2.6, 0.3, t, hPose),
          Kids.at(Cm, 'youssef', yw.x, -0.2, t, yPose),
          Kids.at(Cm, 'eslam', 0.7, 0.6, t, ePose),
        ]);

      // the league chat on a white sheet
      const kc = W.fadeIn(t, tPlayers - 0.3, 0.6);
      s += W.sheet(SX, SY, SW, SH, kc);
      if (kc > 0) {
        let c = `<defs><clipPath id="chat"><rect x="${SX}" y="${SY + 96}" width="${SW}" height="${SH - 100}"/></clipPath></defs>`;
        c +=
          avatar(SX + 56, SY + 50) +
          text(SX + 96, SY + 60, 'Year 8 league', { size: 34, weight: 600, anchor: 'start' });
        c += text(SX + SW - 36, SY + 60, '30 players · stats by Ziad', {
          size: 22,
          fam: 'Inter',
          anchor: 'end',
          fill: W.INK2,
        });
        c += `<path d="M ${SX} ${SY + 96} H ${SX + SW}" stroke="${W.LINE}" stroke-width="2"/>`;
        const scroll = -360 * ease.io(prog(t, tDraws - 0.2, 1.0));
        let m = '';
        // message 1: the list
        const m1 = W.fadeIn(t, tPosts, 0.5);
        if (m1 > 0) {
          let b = text(SX + 60, SY + 150, 'Ziad', {
            size: 24,
            fam: 'Inter',
            anchor: 'start',
            fill: C.skyDeep,
          });
          b += `<rect x="${SX + 40}" y="${SY + 166}" width="${SW - 120}" height="336" rx="26" fill="${C.skySoft}"/>`;
          b += text(SX + 72, SY + 214, 'Goals this season (all 30 of you):', {
            size: 26,
            fam: 'Inter',
            anchor: 'start',
            fill: W.INK2,
          });
          const dim = 1 - 0.6 * W.fadeIn(t, tHides, 0.8);
          G.list.forEach((g, i) => {
            const kk = W.fadeIn(t, tPosts + 0.2 + i * 0.04, 0.3);
            b += text(SX + 110 + (i % 10) * 66, SY + 282 + Math.floor(i / 10) * 64, String(g), {
              size: 36,
              fam: 'Inter',
              op: kk * dim,
            });
          });
          b += text(SX + SW - 90, SY + 534, 'Seen by 3 · 0 replies', {
            size: 22,
            fam: 'Inter',
            anchor: 'end',
            fill: W.INK2,
            op: W.fadeIn(t, tNobody, 0.5),
          });
          m += show(m1, b);
        }
        // message 2: the frequency diagram, one bar at a time
        const m2 = W.fadeIn(t, tDraws + 0.3, 0.5);
        if (m2 > 0) {
          let b = text(SX + 60, SY + 590, 'Ziad', {
            size: 24,
            fam: 'Inter',
            anchor: 'start',
            fill: C.skyDeep,
          });
          b += `<rect x="${SX + 40}" y="${SY + 606}" width="${SW - 80}" height="590" rx="26" fill="#F5F7FA" stroke="${W.LINE}" stroke-width="2"/>`;
          b += text(SX + SW / 2, SY + 668, 'Goals this season', { size: 32, weight: 600 });
          const grow = G.freq.map((_, i) => ease.io(prog(t, tDraws + 0.9 + i * 0.45, 0.8)));
          const values = G.freq.map((_, i) => W.fadeIn(t, tDraws + 1.5 + i * 0.45, 0.3));
          const hi = t >= tHeight ? [null, C.brass, null, null] : [];
          b += `<g transform="translate(0 360)">${chart.draw({ freq: G.freq, grow, values, fill: hi, valueFill: t >= tHeight ? [null, C.brassDeep] : [] })}</g>`;
          m += show(m2, b);
        }
        c += `<g clip-path="url(#chat)"><g transform="translate(0 ${scroll.toFixed(1)})">${m}</g></g>`;
        s += show(kc, c);
      }
      // the definition and the height of a bar
      s += HUD.timedPill(t, 520, 150, 'Shows how often values occur', tShows + 0.3, {
        tone: 'brass',
        size: 36,
      });
      const hk = W.fadeIn(t, tHeight, 0.5);
      if (hk > 0) {
        const x = chart.barX(1) - 20,
          top = chart.yOf(G.freq[1]) + 360 - 360,
          base = chart.yOf(0);
        s += show(
          hk,
          line(x, base, x, top, { stroke: C.brass, sw: 4, k: ease.io(prog(t, tHeight, 0.8)) }) +
            `<path d="M ${x - 10} ${top} H ${x + 10} M ${x - 10} ${base} H ${x + 10}" stroke="${C.brass}" stroke-width="4"/>`,
        );
        s += HUD.timedPill(t, 520, 250, 'Height of a bar = frequency of its class', tHeight + 0.5, {
          tone: 'sky',
          size: 32,
        });
        s += HUD.timedPill(t, chart.mid(1), 920, 'class 5–9: frequency 11', tClass, {
          tone: 'brass',
          size: 26,
        });
      }
      return s;
    },
  });
})();
