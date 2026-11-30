// Exercise illustrations: a side-view athlete drawn as SVG from a few joint positions.
//
// Coordinates are in a 240 × 132 box, mat surface at y = 118, head mostly on the right.
// A pose has:
//   hip, sh (shoulder), head   – points [x, y]
//   spine                      – optional control point to curve the back (cat-cow, hollow)
//   face                       – where the front of the body points: 'down', 'up', 'left',
//                                'right' or 'viewer' (front view, e.g. side planks)
//   near / far                 – { arm: [shoulder, elbow, hand], leg: [hip, knee, ankle, toe?] }
//                                far limbs are drawn darker and behind the body
//   ghost                      – limb positions at the other end of a movement (faint accent)
//   arrows                     – movement arrows (polyline, head at the last point)

const F = 118;       // mat surface
const B = F - 8;     // centre line of a torso lying on the mat
const LF = F - 4;    // centre line of a limb resting on the mat

const POSES = {
  // ---------- Warm-up ----------
  'cat-cow': {
    hip: [85, 70], sh: [145, 72], head: [163, 84], spine: [115, 46], face: 'down',
    near: { arm: [[145, 72], [146, 94], [147, LF]], leg: [[85, 70], [84, LF], [54, LF]] },
    far: { arm: [[145, 72], [150, 94], [152, LF]], leg: [[85, 70], [90, LF], [60, LF]] },
    ghost: [[[88, 76], [115, 90], [142, 78]]],
    arrows: [[[115, 38], [115, 24]], [[115, 98], [115, 108]]],
  },
  'pelvic-tilt': {
    hip: [100, B], sh: [160, B], head: [177, F - 10], face: 'up',
    near: { arm: [[160, B], [136, LF], [112, LF]], leg: [[100, B], [76, 84], [62, 111], [49, F - 2]] },
    far: { arm: null, leg: [[100, B], [80, 86], [67, 111], [54, F - 2]] },
    arrows: [[[120, 84], [120, 98]]],
  },

  // ---------- Anti-extension ----------
  plank: {
    hip: [110, 97], sh: [165, 86], head: [183, 80], face: 'down',
    near: { arm: [[165, 86], [164, LF], [190, LF]], leg: [[110, 97], [77, 104], [46, 110], [41, F - 1]] },
    far: { arm: [[165, 86], [169, LF], [195, LF]], leg: [[110, 97], [78, 103], [48, 109], [44, F - 1]] },
  },
  'knee-plank': {
    hip: [122, 99], sh: [168, 86], head: [186, 80], face: 'down',
    near: { arm: [[168, 86], [167, LF], [194, LF]], leg: [[122, 99], [92, LF], [64, 102]] },
    far: { arm: [[168, 86], [172, LF], [198, LF]], leg: [[122, 99], [95, LF], [67, 104]] },
  },
  'long-lever-plank': {
    hip: [108, 96], sh: [158, 87], head: [176, 80], face: 'down',
    near: { arm: [[158, 87], [178, LF], [204, LF]], leg: [[108, 96], [76, 103], [46, 110], [41, F - 1]] },
    far: { arm: [[158, 87], [182, LF], [208, LF]], leg: [[108, 96], [77, 102], [48, 109], [44, F - 1]] },
    arrows: [[[160, 66], [182, 66]]],
  },
  'dead-bug': {
    hip: [95, B], sh: [152, B], head: [169, F - 10], face: 'up',
    near: { arm: [[152, B], [152, 84], [152, 60]], leg: [[95, B], [95, 76], [64, 76]] },
    far: { arm: [[152, B], [178, 101], [204, 96]], leg: [[95, B], [62, 103], [31, 99]] },
    arrows: [[[200, 82], [208, 92]], [[38, 84], [30, 92]]],
  },
  'bear-hold': {
    hip: [88, 77], sh: [148, 79], head: [166, 73], face: 'down',
    near: { arm: [[148, 79], [148, 97], [149, LF]], leg: [[88, 77], [96, 105], [66, 110], [60, F - 1]] },
    far: { arm: [[148, 79], [153, 97], [154, LF]], leg: [[88, 77], [100, 105], [70, 110], [64, F - 1]] },
  },

  // ---------- Anti-rotation ----------
  'bird-dog': {
    hip: [82, 75], sh: [142, 77], head: [160, 71], face: 'down',
    near: { arm: [[142, 77], [142, 96], [143, LF]], leg: [[82, 75], [50, 75], [20, 75]] },
    far: { arm: [[142, 77], [168, 75], [196, 73]], leg: [[82, 75], [84, LF], [54, LF]] },
  },
  'shoulder-taps': {
    hip: [106, 94], sh: [165, 79], head: [183, 73], face: 'down',
    near: { arm: [[165, 79], [178, 95], [163, 88]], leg: [[106, 94], [75, 102], [46, 110], [41, F - 1]] },
    far: { arm: [[165, 79], [167, 97], [168, LF]], leg: [[106, 94], [77, 101], [48, 109], [44, F - 1]] },
    arrows: [[[198, 104], [198, 90], [190, 82]]],
  },
  'bear-shoulder-taps': {
    hip: [88, 77], sh: [148, 79], head: [166, 73], face: 'down',
    near: { arm: [[148, 79], [162, 95], [150, 87]], leg: [[88, 77], [96, 105], [66, 110], [60, F - 1]] },
    far: { arm: [[148, 79], [153, 97], [154, LF]], leg: [[88, 77], [100, 105], [70, 110], [64, F - 1]] },
    arrows: [[[182, 104], [182, 90], [174, 82]]],
  },
  'plank-up-downs': {
    hip: [108, 94], sh: [165, 79], head: [183, 73], face: 'down',
    near: { arm: [[165, 79], [166, 97], [167, LF]], leg: [[108, 94], [76, 102], [46, 110], [41, F - 1]] },
    far: { arm: [[165, 79], [170, 97], [171, LF]], leg: [[108, 94], [78, 101], [48, 109], [44, F - 1]] },
    ghost: [[[165, 89], [164, LF], [190, LF]]],
    arrows: [[[200, 110], [200, 86]], [[208, 86], [208, 110]]],
  },

  // ---------- Lateral (front view: the athlete faces you) ----------
  'side-plank': {
    hip: [105, 97], sh: [165, 81], head: [182, 72], face: 'viewer',
    near: { arm: [[165, 81], [163, 55], [161, 30]], leg: [[105, 97], [74, 104], [44, 111], [38, F - 1]] },
    far: { arm: [[165, 81], [166, LF], [184, LF]], leg: [[105, 97], [76, 106], [47, 113]] },
  },
  'knee-side-plank': {
    hip: [112, 99], sh: [165, 81], head: [182, 72], face: 'viewer',
    near: { arm: [[165, 81], [164, 55], [163, 30]], leg: [[112, 99], [82, LF], [60, 99]] },
    far: { arm: [[165, 81], [166, LF], [184, LF]], leg: [[112, 99], [85, LF], [62, 102]] },
  },
  'side-plank-leg-lift': {
    hip: [105, 97], sh: [165, 81], head: [182, 72], face: 'viewer',
    near: { arm: [[165, 81], [148, 90], [126, 94]], leg: [[105, 97], [74, 84], [44, 71]] },
    far: { arm: [[165, 81], [166, LF], [184, LF]], leg: [[105, 97], [76, 106], [46, 112], [40, F - 1]] },
    ghost: [[[105, 97], [74, 104], [44, 110]]],
    arrows: [[[30, 102], [30, 74]]],
  },

  // ---------- Flexion ----------
  'heel-taps': {
    hip: [95, B], sh: [152, B], head: [169, F - 10], face: 'up',
    near: { arm: [[152, B], [128, LF], [104, LF]], leg: [[95, B], [95, 76], [64, 76]] },
    far: { arm: null, leg: [[95, B], [99, 76], [68, 76]] },
    ghost: [[[95, 76], [72, 106]]],
    arrows: [[[56, 82], [56, 104]]],
  },
  'hollow-hold': {
    hip: [98, 107], sh: [148, 96], head: [163, 87], spine: [124, 120], face: 'up',
    near: { arm: [[148, 96], [172, 100], [198, 97]], leg: [[98, 107], [66, 100], [33, 92]] },
    far: { arm: [[148, 96], [171, 86], [196, 78]], leg: [[98, 107], [67, 102], [35, 95]] },
  },
  'hollow-rocks': {
    hip: [98, 107], sh: [148, 96], head: [163, 87], spine: [124, 120], face: 'up',
    near: { arm: [[148, 96], [172, 100], [198, 97]], leg: [[98, 107], [66, 100], [33, 92]] },
    far: { arm: [[148, 96], [171, 86], [196, 78]], leg: [[98, 107], [67, 102], [35, 95]] },
    arrows: [[[146, 127], [123, 130], [100, 127]], [[100, 127], [123, 130], [146, 127]]],
  },
  'reverse-crunch': {
    hip: [112, 104], sh: [165, B], head: [182, F - 10], face: 'up',
    near: { arm: [[165, B], [140, LF], [115, LF]], leg: [[112, 104], [128, 74], [100, 62]] },
    far: { arm: null, leg: [[112, 104], [131, 76], [104, 65]] },
    ghost: [[[108, F - 6], [88, 80], [58, 82]]],
    arrows: [[[68, 70], [90, 54]]],
  },
  'v-ups': {
    hip: [112, F - 7], sh: [142, 72], head: [152, 57], face: 'left',
    near: { arm: [[142, 72], [120, 60], [98, 49]], leg: [[112, F - 7], [88, 82], [64, 51]] },
    far: { arm: [[142, 72], [122, 62], [100, 52]], leg: [[112, F - 7], [91, 83], [67, 53]] },
    arrows: [[[30, 104], [36, 84], [48, 66]], [[212, 104], [204, 84], [190, 68]]],
  },

  // ---------- Back & glutes ----------
  'glute-bridge': {
    hip: [110, 80], sh: [165, B], head: [182, F - 10], face: 'up',
    near: { arm: [[165, B], [140, LF], [115, LF]], leg: [[110, 80], [74, 70], [66, 109], [52, F - 2]] },
    far: { arm: null, leg: [[110, 80], [78, 72], [71, 109], [57, F - 2]] },
    arrows: [[[112, 106], [112, 92]]],
  },
  'single-leg-bridge': {
    hip: [110, 80], sh: [165, B], head: [182, F - 10], face: 'up',
    near: { arm: [[165, B], [140, LF], [115, LF]], leg: [[110, 80], [74, 70], [39, 60]] },
    far: { arm: null, leg: [[110, 80], [78, 72], [71, 109], [57, F - 2]] },
    arrows: [[[122, 106], [122, 92]]],
  },
  'superman-hold': {
    hip: [100, 108], sh: [152, 100], head: [170, 91], face: 'down',
    near: { arm: [[152, 100], [178, 101], [204, 99]], leg: [[100, 108], [66, 103], [33, 97]] },
    far: { arm: [[152, 100], [178, 91], [204, 84]], leg: [[100, 108], [67, 105], [35, 100]] },
  },
  swimmers: {
    hip: [100, 108], sh: [152, 100], head: [170, 91], face: 'down',
    near: { arm: [[152, 100], [178, 103], [204, 104]], leg: [[100, 108], [66, 105], [33, 103]] },
    far: { arm: [[152, 100], [177, 87], [202, 75]], leg: [[100, 108], [67, 100], [35, 91]] },
    arrows: [[[216, 72], [216, 96]], [[22, 86], [22, 108]]],
  },
  'prone-y-raise': {
    hip: [100, 108], sh: [150, 98], head: [168, 91], face: 'down',
    near: { arm: [[150, 98], [167, 80], [184, 63]], leg: [[100, 108], [66, 103], [33, 97]] },
    far: { arm: [[150, 98], [171, 83], [192, 68]], leg: [[100, 108], [67, 105], [35, 100]] },
  },

  // ---------- Rotation ----------
  'knee-windshield-wipers': {
    hip: [95, B], sh: [152, B], head: [169, F - 10], face: 'up',
    near: { arm: [[152, B], [140, LF], [124, LF]], leg: [[95, B], [95, 74], [64, 74]] },
    far: { arm: null, leg: [[95, B], [99, 74], [68, 74]] },
    ghost: [[[95, B], [72, 90], [46, 94]]],
    arrows: [[[58, 62], [42, 68], [33, 82]]],
  },
  'windshield-wipers': {
    hip: [100, B], sh: [157, B], head: [174, F - 10], face: 'up',
    near: { arm: [[157, B], [145, LF], [129, LF]], leg: [[100, B], [100, 72], [100, 38]] },
    far: { arm: null, leg: [[100, B], [104, 72], [104, 38]] },
    ghost: [[[100, B], [68, 90], [41, 70]]],
    arrows: [[[86, 30], [62, 36], [45, 54]]],
  },
  'russian-twist': {
    hip: [112, F - 7], sh: [148, 72], head: [159, 58], face: 'left',
    near: { arm: [[148, 72], [134, 90], [114, 90]], leg: [[112, F - 7], [82, 84], [63, 110], [49, F - 2]] },
    far: { arm: [[148, 72], [138, 92], [118, 93]], leg: [[112, F - 7], [86, 86], [67, 110], [53, F - 2]] },
    arrows: [[[94, 74], [104, 66], [118, 64]], [[142, 98], [130, 104], [118, 104]]],
  },
  'side-plank-reach': {
    hip: [105, 97], sh: [165, 81], head: [182, 72], face: 'viewer',
    near: { arm: [[165, 81], [150, 103], [124, 109]], leg: [[105, 97], [74, 104], [44, 111], [38, F - 1]] },
    far: { arm: [[165, 81], [166, LF], [184, LF]], leg: [[105, 97], [76, 106], [47, 113]] },
    ghost: [[[165, 81], [163, 55], [161, 30]]],
    arrows: [[[150, 30], [137, 52], [132, 80]]],
  },
};

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

// Each colour comes in three tones: shade (side away from the light), base and light (highlight).
const COLORS = {
  near: {
    skin: { shade: '#c48a68', base: '#e8b892', light: '#f2c9a7' },
    shirt: { shade: '#2c5fc4', base: '#4f8cff', light: '#74a5ff' },
    shorts: { shade: '#3a4555', base: '#566377', light: '#68768c' },
    shoe: { shade: '#9aa6b6', base: '#f1f4f8', light: '#ffffff' },
    hair: { shade: '#2e1f17', base: '#4a3223', light: '#5f4130' },
  },
  far: {
    skin: { shade: '#8f6249', base: '#b5836a', light: '#c08f76' },
    shirt: { shade: '#1f468f', base: '#2e5cb3', light: '#3b69bd' },
    shorts: { shade: '#283039', base: '#3a4351', light: '#4b5567' },
    shoe: { shade: '#707b8a', base: '#a3aebc', light: '#b8c2ce' },
  },
  mat: '#2c3a4c',
  matEdge: '#3d4f66',
};

const FACE = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

const r1 = n => Math.round(n * 10) / 10;
const pt = ([x, y]) => `${r1(x)},${r1(y)}`;
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, k) => [a[0] * k, a[1] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const len = a => Math.hypot(a[0], a[1]) || 1;
const unit = a => mul(a, 1 / len(a));
const perp = a => [-a[1], a[0]];

const LIGHT = unit([-0.35, -1]); // light comes from the top left
const towardLight = n => (dot(n, LIGHT) >= 0 ? n : mul(n, -1));
const circle = (c, r, fill) => `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(r)}"${fill ? ` fill="${fill}"` : ''}/>`;

// A tapered segment: two round ends joined by a quad.
function seg(a, b, w1, w2, fill) {
  const n = mul(perp(unit(sub(b, a))), 0.5);
  const quad = [add(a, mul(n, w1)), add(b, mul(n, w2)), sub(b, mul(n, w2)), sub(a, mul(n, w1))];
  return `<g fill="${fill}">${circle(a, w1 / 2)}${circle(b, w2 / 2)}`
    + `<polygon points="${quad.map(pt).join(' ')}"/></g>`;
}

// Shaded segment layers. A narrower, lighter copy shifted toward the light stays inside the outline.
const LAYERS = [
  { tone: 'shade', scale: 1, shift: 0 },
  { tone: 'base', scale: 0.7, shift: 0.13 },
  { tone: 'light', scale: 0.3, shift: 0.22 },
];
function shadedSegs(list, pal) {
  // list: [[a, b, w1, w2], ...] — drawn layer by layer so joints blend without dark seams
  return LAYERS.map(({ tone, scale, shift }) => list.map(([a, b, w1, w2]) => {
    const n = towardLight(perp(unit(sub(b, a))));
    return seg(add(a, mul(n, w1 * shift)), add(b, mul(n, w2 * shift)), w1 * scale, w2 * scale, pal[tone]);
  }).join('')).join('');
}

// Torso outline: sampled along the spine with separate front (belly/chest) and back profiles.
const PROFILE_T = [0, 0.25, 0.5, 0.78, 1];
const PROFILE = {
  front: [7.5, 7, 7.5, 9.5, 7],
  back: [9.5, 7.5, 7, 8.5, 7],
  even: [8.5, 7.5, 7.8, 9.5, 8],
};
function profileAt(list, t) {
  for (let i = 1; i < PROFILE_T.length; i++) {
    if (t <= PROFILE_T[i]) {
      const k = (t - PROFILE_T[i - 1]) / (PROFILE_T[i] - PROFILE_T[i - 1]);
      return list[i - 1] + (list[i] - list[i - 1]) * k;
    }
  }
  return list[list.length - 1];
}

function spineAt(p, t) {
  return p.spine
    ? add(add(mul(p.hip, (1 - t) ** 2), mul(p.spine, 2 * (1 - t) * t)), mul(p.sh, t * t))
    : lerp(p.hip, p.sh, t);
}

// Samples of the torso: true centre, unit normal and half thickness at each point.
function torsoSamples(p, from, to, steps = 16) {
  const faceVec = FACE[p.face];
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    const c = spineAt(p, t);
    const tan = unit(sub(spineAt(p, Math.min(1, t + 0.01)), spineAt(p, Math.max(0, t - 0.01))));
    let n = perp(tan);
    let fw, bw;
    if (faceVec) {
      if (dot(n, faceVec) < 0) n = mul(n, -1);
      fw = profileAt(PROFILE.front, t);
      bw = profileAt(PROFILE.back, t);
    } else {
      fw = bw = profileAt(PROFILE.even, t);
    }
    out.push({ center: add(c, mul(n, (fw - bw) / 2)), n, half: (fw + bw) / 2 });
  }
  return out;
}

function shadedTorso(p, from, to, pal) {
  const samples = torsoSamples(p, from, to);
  return LAYERS.map(({ tone, scale, shift }) => {
    const sideA = [], sideB = [];
    for (const { center, n, half } of samples) {
      const c = add(center, mul(towardLight(n), half * 2 * shift));
      sideA.push(add(c, mul(n, half * scale)));
      sideB.push(sub(c, mul(n, half * scale)));
    }
    return `<polygon fill="${pal[tone]}" points="${[...sideA, ...sideB.reverse()].map(pt).join(' ')}"/>`;
  }).join('');
}

function drawArm(arm, c) {
  if (!arm) return '';
  const [s, e, h] = arm;
  return shadedSegs([[s, e, 8.5, 7], [e, h, 6.8, 5.2]], c.skin)
    + shadedSegs([[s, lerp(s, e, 0.45), 10.5, 8.6]], c.shirt)
    + circle(h, 3.5, c.skin.shade) + circle(add(h, mul(LIGHT, 0.6)), 2.6, c.skin.base);
}

function drawLeg(leg, c) {
  if (!leg) return '';
  const [h, k, a, toe] = leg;
  const tip = toe || add(a, mul(unit(sub(a, k)), 9));
  return shadedSegs([[h, k, 13, 9.5], [k, a, 9.5, 6.5]], c.skin)
    + shadedSegs([[h, lerp(h, k, 0.5), 14.5, 12]], c.shorts)
    + shadedSegs([[a, tip, 7.8, 5.8]], c.shoe);
}

function drawHead(p) {
  const { skin, hair } = COLORS.near;
  const crown = unit(sub(p.head, p.sh));
  const f = FACE[p.face];
  const lightOff = (c, k) => add(c, mul(LIGHT, k));
  const shadedBall = (c, r, pal) => circle(c, r, pal.shade) + circle(lightOff(c, r * 0.16), r * 0.8, pal.base)
    + circle(lightOff(c, r * 0.45), r * 0.28, pal.light);
  if (!f) {
    // Front view: hair on top of the head.
    return shadedBall(add(p.head, mul(crown, 1.8)), 9.6, hair)
      + shadedBall(sub(p.head, mul(crown, 0.6)), 8.8, skin);
  }
  const back = mul(f, -1);
  const faceC = add(p.head, add(mul(f, 1.1), mul(crown, -0.3)));
  const nose = add(p.head, add(mul(f, 9.4), mul(crown, -0.5)));
  const ear = add(p.head, add(mul(back, 0.8), mul(crown, -0.6)));
  return shadedBall(add(p.head, add(mul(back, 1.7), mul(crown, 1.2))), 9.6, hair)
    + shadedBall(faceC, 8.8, skin)
    + circle(nose, 1.9, skin.base)
    + circle(ear, 1.9, '#d9a17e');
}

// Soft shadows on the mat wherever the body is close to it.
function contactShadows(p) {
  const pts = [];
  for (const side of [p.near, p.far]) for (const limb of [side.arm, side.leg]) if (limb) pts.push(...limb);
  for (let i = 0; i <= 12; i++) pts.push(spineAt(p, i / 12));
  const xs = pts.filter(([, y]) => y >= F - 13).map(([x]) => Math.round(x / 6) * 6);
  return [...new Set(xs)]
    .map(x => `<ellipse cx="${x}" cy="${F + 2}" rx="9" ry="2.6" fill="#000" opacity="0.32"/>`)
    .join('');
}

function drawGhost(points) {
  let out = '';
  for (let i = 1; i < points.length; i++) out += seg(points[i - 1], points[i], 9, 7, 'currentColor');
  return `<g class="ghost">${out}</g>`;
}

function drawArrow(p) {
  const end = p[p.length - 1];
  const dir = unit(sub(end, p[p.length - 2]));
  const n = perp(dir);
  const tipBase = sub(end, mul(dir, 6));
  const line = [...p.slice(0, -1), tipBase];
  const head = [end, add(tipBase, mul(n, 4)), sub(tipBase, mul(n, 4))];
  return `<polyline class="arrow" points="${line.map(pt).join(' ')}"/>`
    + `<polygon class="arrowhead" points="${head.map(pt).join(' ')}"/>`;
}

export const hasFigure = id => id in POSES;

// Returns an SVG string. mirror: flip horizontally (e.g. the right side of a side plank).
export function figure(id, { mirror = false, cls = '' } = {}) {
  const p = POSES[id];
  if (!p) return '';
  const near = COLORS.near, far = COLORS.far;
  const body = [
    `<g filter="url(#fig-soft)">${contactShadows(p)}</g>`,
    drawArm(p.far.arm, far),
    drawLeg(p.far.leg, far),
    (p.ghost || []).map(drawGhost).join(''),
    shadedSegs([[p.sh, lerp(p.sh, p.head, 0.75), 6.5, 6]], near.skin), // neck
    shadedTorso(p, 0, 1, near.shirt),
    shadedTorso(p, 0, 0.3, near.shorts),
    drawLeg(p.near.leg, near),
    drawHead(p),
    drawArm(p.near.arm, near),
    (p.arrows || []).map(drawArrow).join(''),
  ].join('');
  return `
    <svg class="fig ${cls}" viewBox="0 0 240 132" role="img" aria-label="Illustration">
      <defs><filter id="fig-soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="1.8"/></filter></defs>
      <g${mirror ? ' transform="translate(240 0) scale(-1 1)"' : ''}>
        <rect x="10" y="${F + 1}" width="220" height="6" rx="3" fill="${COLORS.mat}"/>
        <rect x="10" y="${F + 1}" width="220" height="1.5" rx="0.75" fill="${COLORS.matEdge}"/>
        ${body}
      </g>
    </svg>`;
}
