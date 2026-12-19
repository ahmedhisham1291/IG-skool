# Cast: the recurring characters of the lesson videos (experiment, branch only)

Every video must show the same people. So a character is never drawn by hand in a scene: it is
a description file, drawn by one shared rig.

- `rig.js`, `head.js`: the skeleton (limbs, hands, torso) and one head model that turns, so the
  face is the same person from the front, three-quarter, side and back.
- `library.js`: what every character can do. Expressions (`happy`, `explaining`, `thinking`,
  `surprised`, `confused`, `oops`, `proud`, `laughing`, `tired`, `deadpan`, `listening`), poses
  (`stand`, `point`, `pointUp`, `pointer`, `write`, `armsFolded`, `present`, `celebrate`, `count`,
  `shrug`, `thumbsUp`, `think`, `holdPen`, `wave`, `outOfBreath`), the `walk` and `run` cycles,
  the talking mouth (`talk`) and the blink.
- `cast.js`: `Cast.draw(id, pose)` returns an SVG string with the feet at (0, 0).
- `characters/*.js`: the cast. Each file is data only: head size, skin, hair, eyes, brows, beard,
  glasses, body lengths, outfit (and spare outfits), palette.
  - `ahmed.js`: Ahmed, the teacher (adult presenter, 1.8 m). Default outfit navy T-shirt and
    slate shorts; `outfits.hoodie`; glasses optional and off.
  - `youssef.js`: Youssef, a pupil of about 12 (1.42 m), sky jersey number 7.

A new character is a new file in `characters/`; nothing else changes.

## How a lesson scene uses him

Load the files in this order (they are plain browser scripts, no imports): `rig.js`, `head.js`,
`library.js`, `cast.js`, then the characters. Then, in a scene, for the frame at time `t`:

```js
const pose = {
  ...Cast.pose('point'), // a named pose
  turn: -35, // three-quarter, facing screen left (toward the board)
  face: 'explaining', // a named expression
  mouth: Cast.talk(t), // talking while his line is spoken; leave out when silent
  blink: Cast.blink(t),
};
svg += `<g transform="translate(1745, 962) scale(0.74)">${Cast.draw('ahmed', pose)}</g>`;
```

For walking or running use `{ ...Cast.walk(phase) }` or `{ ...Cast.run(phase) }` (side view;
`turn: -90` walks to the left). A hand can be swapped in any pose:
`arms: { ...p.arms, R: { ...p.arms.R, hand: 'count2' } }` (hands: `open`, `fist`, `point`,
`thumb`, `count1` to `count5`, `pen`, `pointer`).

Rules for the teacher in lessons: Ahmed stands small in a lower corner (a fifth to a quarter of
the frame height), never over the maths; he talks while the caption shows his line, points at what
is being drawn, and walks aside when a drawing needs his corner.

Not done yet (next steps if the owner keeps this look): a `s.character()` part in `runtime.js`
so scene files call him through the renderer's own API and the layout checks see him; mouth shapes
timed from the narration's words (`timings.json`) instead of the generic `talk` loop.

## A 3D version

The same description files could drive a 3D Ahmed, but the parts would have to be modelled
once: a rigged mesh (head with these features, hair, stubble, clothes), facial blend shapes for
the expressions, and animation clips for the poses and cycles. That is modelling work for a 3D
artist (or a licensed base model), then about the same code as `pilots/looks/b-3d` to pose him.
Software rendering here is about three times slower than this 2D rig.
