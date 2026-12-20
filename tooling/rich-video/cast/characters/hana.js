/* Hana: an invented pupil of about 11 in the IG Skool cast (drawn from no photo). Fair skin, soft mint hijab, mint dress with a white collar and long sleeves, white leggings. */
/* global Cast */
Cast.define({
  id: 'hana',
  name: 'Hana',
  kind: 'girl',
  age: 11,
  height: 232,
  build: 0.92,
  skin: '#E8BC98',
  blush: true,
  head: {
    rx: 40,
    ry: 40,
  },
  eyes: {
    rx: 10.6,
    ry: 13,
    iris: 8.2,
    color: '#5A3A22',
  },
  brows: {
    color: '#2A1C14',
    w: 4,
  },
  hijab: {
    color: '#BFE8D4',
    edge: '#6CC5A0',
  },
  face: {
    lashes: true,
    eyeSpread: 29,
    eyeY: 0.06,
    browArch: 5,
    browLen: 0.85,
    nose: { style: 'button', w: 4, shade: -0.24 },
    mouthW: 0.48,
    mouthY: 0.55,
    lip: '#D0707E',
    freckles: true,
    blush: 1.3,
  },
  beard: null,
  glasses: null,
  outfit: {
    top: {
      kind: 'dress',
      color: '#6CC5A0',
      length: 0.74,
      collar: true,
      sleeves: 'long',
      trim: '#FFFFFF',
    },
    bottom: {
      kind: 'none',
      color: '#FFFFFF',
    },
    legs: '#FFFFFF',
    socks: null,
    shoes: {
      color: '#0F2542',
      sole: '#6CC5A0',
    },
  },
  signature: '#6CC5A0',
  colour: 'mint',
  personality: 'The dreamer: imagines the story behind the numbers.',
  look: 'Fair skin, soft mint hijab, mint dress with a white collar and long sleeves, white leggings.',
});
