// Simple side-view figure illustrations for each exercise, drawn as SVG.
// Coordinates are in a 240 × 130 box, floor at y = 118, head on the right.
//
// A pose has:
//   hip, sh (shoulder), head      – points [x, y]
//   spine                         – optional control point to curve the back
//   near / far                    – { arm: [...points], leg: [...points] }; far limbs are drawn darker, behind
//   ghost                         – polylines for the other end of a movement (dashed, accent colour)
//   arrows                        – polylines with an arrowhead at the end (accent colour)

const F = 118; // floor

const POSES = {
  // ---------- Warm-up ----------
  'cat-cow': {
    hip: [85, 72], sh: [145, 74], head: [163, 84], spine: [115, 50],
    near: { arm: [[145, 74], [146, 96], [147, F]], leg: [[85, 72], [84, F - 2], [52, F - 2]] },
    far: { arm: [[145, 74], [150, 96], [152, F]], leg: [[85, 72], [90, F - 2], [58, F - 2]] },
    ghost: [[[85, 76], [115, 92], [145, 76]]],
    arrows: [[[115, 44], [115, 32]], [[115, 98], [115, 108]]],
  },
  'pelvic-tilt': {
    hip: [100, F - 5], sh: [160, F - 5], head: [178, F - 9],
    near: { arm: [[160, F - 5], [135, F - 2], [110, F - 2]], leg: [[100, F - 5], [74, 84], [58, F - 2]] },
    far: { arm: null, leg: [[100, F - 5], [78, 86], [64, F - 2]] },
    arrows: [[[136, 98], [124, 104], [116, 108]]],
  },

  // ---------- Anti-extension ----------
  plank: {
    hip: [110, 99], sh: [165, 87], head: [183, 81],
    near: { arm: [[165, 87], [164, F - 3], [192, F - 3]], leg: [[110, 99], [77, 106], [45, 112], [42, F]] },
    far: { arm: [[165, 87], [169, F - 3], [196, F - 3]], leg: [[110, 99], [78, 105], [47, 111], [45, F]] },
  },
  'knee-plank': {
    hip: [122, 101], sh: [168, 87], head: [186, 81],
    near: { arm: [[168, 87], [167, F - 3], [195, F - 3]], leg: [[122, 101], [90, F - 3], [60, 104]] },
    far: { arm: [[168, 87], [172, F - 3], [199, F - 3]], leg: [[122, 101], [93, F - 3], [64, 105]] },
  },
  'long-lever-plank': {
    hip: [108, 97], sh: [160, 87], head: [178, 80],
    near: { arm: [[160, 87], [180, F - 3], [205, F - 3]], leg: [[108, 97], [76, 105], [45, 112], [42, F]] },
    far: { arm: [[160, 87], [184, F - 3], [209, F - 3]], leg: [[108, 97], [77, 104], [47, 111], [45, F]] },
    arrows: [[[168, 108], [184, 108]]],
  },
  'dead-bug': {
    hip: [95, F - 5], sh: [152, F - 5], head: [170, F - 9],
    near: { arm: [[152, F - 5], [152, 86], [152, 58]], leg: [[95, F - 5], [95, 78], [62, 78]] },
    far: { arm: [[152, F - 5], [178, 102], [204, 98]], leg: [[95, F - 5], [62, 104], [30, 100]] },
    arrows: [[[200, 86], [208, 96]], [[38, 88], [30, 96]]],
  },
  'bear-hold': {
    hip: [88, 78], sh: [148, 80], head: [166, 74],
    near: { arm: [[148, 80], [148, 99], [149, F]], leg: [[88, 78], [96, 104], [62, F - 1]] },
    far: { arm: [[148, 80], [153, 99], [154, F]], leg: [[88, 78], [100, 104], [66, F - 1]] },
    arrows: [[[96, 116], [96, 110]]],
  },

  // ---------- Anti-rotation ----------
  'bird-dog': {
    hip: [82, 76], sh: [142, 78], head: [160, 72],
    near: { arm: [[142, 78], [142, 98], [143, F]], leg: [[82, 76], [50, 76], [18, 76]] },
    far: { arm: [[142, 78], [168, 76], [196, 74]], leg: [[82, 76], [84, F - 2], [52, F - 2]] },
  },
  'shoulder-taps': {
    hip: [106, 95], sh: [165, 80], head: [183, 74],
    near: { arm: [[165, 80], [176, 96], [162, 88]], leg: [[106, 95], [75, 104], [45, 112], [42, F]] },
    far: { arm: [[165, 80], [168, 99], [169, F]], leg: [[106, 95], [77, 103], [48, 111], [46, F]] },
    arrows: [[[182, 108], [182, 94], [172, 86]]],
  },
  'bear-shoulder-taps': {
    hip: [88, 78], sh: [148, 80], head: [166, 74],
    near: { arm: [[148, 80], [162, 96], [150, 88]], leg: [[88, 78], [96, 104], [62, F - 1]] },
    far: { arm: [[148, 80], [153, 99], [154, F]], leg: [[88, 78], [100, 104], [66, F - 1]] },
    arrows: [[[168, 108], [168, 94], [158, 86]]],
  },
  'plank-up-downs': {
    hip: [108, 95], sh: [165, 80], head: [183, 74],
    near: { arm: [[165, 80], [166, 99], [167, F]], leg: [[108, 95], [76, 104], [45, 112], [42, F]] },
    far: { arm: [[165, 80], [170, 99], [171, F]], leg: [[108, 95], [78, 103], [48, 111], [46, F]] },
    ghost: [[[165, 90], [164, F - 3], [190, F - 3]]],
    arrows: [[[196, 112], [196, 86]], [[204, 86], [204, 112]]],
  },

  // ---------- Lateral (front view: body faces you) ----------
  'side-plank': {
    hip: [105, 98], sh: [165, 82], head: [182, 74],
    near: { arm: [[165, 82], [163, 56], [161, 30]], leg: [[105, 98], [74, 106], [44, 113], [38, F]] },
    far: { arm: [[165, 82], [166, F - 2], [184, F - 2]], leg: [[105, 98], [76, 107], [46, 115]] },
  },
  'knee-side-plank': {
    hip: [112, 100], sh: [165, 82], head: [182, 74],
    near: { arm: [[165, 82], [164, 56], [163, 30]], leg: [[112, 100], [80, F - 3], [56, 100]] },
    far: { arm: [[165, 82], [166, F - 2], [184, F - 2]], leg: [[112, 100], [83, F - 2], [58, 103]] },
  },
  'side-plank-leg-lift': {
    hip: [105, 98], sh: [165, 82], head: [182, 74],
    near: { arm: [[165, 82], [158, 92], [130, 98]], leg: [[105, 98], [74, 84], [44, 70]] },
    far: { arm: [[165, 82], [166, F - 2], [184, F - 2]], leg: [[105, 98], [76, 107], [46, 115], [40, F]] },
    ghost: [[[105, 98], [74, 104], [44, 111]]],
    arrows: [[[34, 100], [34, 74]]],
  },

  // ---------- Flexion ----------
  'heel-taps': {
    hip: [95, F - 5], sh: [152, F - 5], head: [170, F - 9],
    near: { arm: [[152, F - 5], [128, F - 2], [104, F - 2]], leg: [[95, F - 5], [95, 78], [62, 78]] },
    far: { arm: null, leg: [[95, F - 5], [99, 78], [66, 78]] },
    ghost: [[[95, 78], [70, 110]]],
    arrows: [[[56, 86], [56, 108]]],
  },
  'hollow-hold': {
    hip: [98, 110], sh: [148, 98], head: [164, 88], spine: [125, 116],
    near: { arm: [[148, 98], [172, 92], [198, 86]], leg: [[98, 110], [66, 102], [32, 94]] },
    far: { arm: [[148, 98], [174, 94], [200, 89]], leg: [[98, 110], [67, 104], [34, 97]] },
  },
  'hollow-rocks': {
    hip: [98, 110], sh: [148, 98], head: [164, 88], spine: [125, 116],
    near: { arm: [[148, 98], [172, 92], [198, 86]], leg: [[98, 110], [66, 102], [32, 94]] },
    far: { arm: [[148, 98], [174, 94], [200, 89]], leg: [[98, 110], [67, 104], [34, 97]] },
    arrows: [[[150, 126], [125, 129], [100, 126]], [[100, 126], [125, 129], [150, 126]]],
  },
  'reverse-crunch': {
    hip: [112, 106], sh: [165, F - 5], head: [182, F - 9],
    near: { arm: [[165, F - 5], [140, F - 2], [115, F - 2]], leg: [[112, 106], [128, 76], [100, 62]] },
    far: { arm: null, leg: [[112, 106], [131, 78], [104, 65]] },
    ghost: [[[108, F - 4], [88, 80], [58, 82]]],
    arrows: [[[70, 72], [92, 56]]],
  },
  'v-ups': {
    hip: [112, F - 4], sh: [142, 74], head: [152, 58],
    near: { arm: [[142, 74], [120, 62], [98, 50]], leg: [[112, F - 4], [88, 84], [64, 52]] },
    far: { arm: [[142, 74], [122, 64], [100, 53]], leg: [[112, F - 4], [91, 85], [67, 54]] },
    ghost: [[[112, F - 4], [70, F - 4], [30, F - 4]], [[142, F - 4], [186, F - 4], [212, F - 4]]],
  },

  // ---------- Back & glutes ----------
  'glute-bridge': {
    hip: [110, 82], sh: [165, F - 5], head: [182, F - 8],
    near: { arm: [[165, F - 5], [140, F - 2], [115, F - 2]], leg: [[110, 82], [72, 72], [64, F - 2]] },
    far: { arm: null, leg: [[110, 82], [76, 74], [69, F - 2]] },
    ghost: [[[118, F - 4], [140, F - 4]]],
    arrows: [[[110, 108], [110, 92]]],
  },
  'single-leg-bridge': {
    hip: [110, 82], sh: [165, F - 5], head: [182, F - 8],
    near: { arm: [[165, F - 5], [140, F - 2], [115, F - 2]], leg: [[110, 82], [74, 72], [38, 62]] },
    far: { arm: null, leg: [[110, 82], [76, 74], [69, F - 2]] },
    arrows: [[[120, 108], [120, 92]]],
  },
  'superman-hold': {
    hip: [100, 112], sh: [152, 104], head: [170, 96],
    near: { arm: [[152, 104], [178, 96], [204, 88]], leg: [[100, 112], [66, 106], [32, 100]] },
    far: { arm: [[152, 104], [180, 99], [206, 92]], leg: [[100, 112], [67, 108], [34, 103]] },
  },
  swimmers: {
    hip: [100, 112], sh: [152, 104], head: [170, 96],
    near: { arm: [[152, 104], [178, 92], [204, 80]], leg: [[100, 112], [66, 108], [32, 106]] },
    far: { arm: [[152, 104], [180, 103], [206, 102]], leg: [[100, 112], [67, 103], [34, 94]] },
    arrows: [[[214, 76], [214, 100]], [[24, 90], [24, 112]]],
  },
  'prone-y-raise': {
    hip: [100, 112], sh: [150, 102], head: [168, 94],
    near: { arm: [[150, 102], [174, 88], [196, 74]], leg: [[100, 112], [66, 106], [32, 100]] },
    far: { arm: [[150, 102], [177, 92], [200, 80]], leg: [[100, 112], [67, 108], [34, 103]] },
  },
};

const pts = p => p.map(([x, y]) => `${x},${y}`).join(' ');
const line = (p, cls) => (p ? `<polyline points="${pts(p)}" class="${cls}"/>` : '');

function arrow(p) {
  const [x1, y1] = p[p.length - 2];
  const [x2, y2] = p[p.length - 1];
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 7;
  const wing = s => [x2 - h * Math.cos(a + s * 0.5), y2 - h * Math.sin(a + s * 0.5)];
  return `<polyline points="${pts(p)}" class="arrow"/><polyline points="${pts([wing(1), [x2, y2], wing(-1)])}" class="arrow"/>`;
}

export const hasFigure = id => id in POSES;

// Returns an SVG string. mirror: flip horizontally (e.g. the right side of a side plank).
export function figure(id, { mirror = false, cls = '' } = {}) {
  const p = POSES[id];
  if (!p) return '';
  const torso = p.spine
    ? `<path d="M${p.hip} Q${p.spine} ${p.sh}" class="torso"/>`
    : `<polyline points="${pts([p.hip, p.sh])}" class="torso"/>`;
  return `
    <svg class="fig ${cls}" viewBox="0 0 240 132" role="img" aria-label="Illustration">
      <g${mirror ? ' transform="translate(240 0) scale(-1 1)"' : ''}>
        <line x1="8" y1="${F + 2}" x2="232" y2="${F + 2}" class="floor"/>
        ${line(p.far.arm, 'limb far')}${line(p.far.leg, 'limb far')}
        ${(p.ghost || []).map(g => line(g, 'ghost')).join('')}
        ${torso}
        <polyline points="${pts([p.sh, p.head])}" class="neck"/>
        <circle cx="${p.head[0]}" cy="${p.head[1]}" r="10" class="head"/>
        ${line(p.near.leg, 'limb')}${line(p.near.arm, 'limb')}
        ${(p.arrows || []).map(arrow).join('')}
      </g>
    </svg>`;
}
