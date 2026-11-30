// Exercise illustrations: an athlete drawn as SVG from a few joint positions.
//
// Coordinates are in a 240 × 132 box, mat surface at y = 118.
// A pose has:
//   hip, sh (shoulder), head   – points [x, y]
//   spine                      – optional control point to curve the back
//   face                       – where the front of the body points: 'down', 'up', 'left', 'right',
//                                or 'viewer' together with view: 'front' (the athlete faces you)
//   view: 'front'              – front view: wide shoulders/hips, limbs attach at the corners
//   near / far                 – { arm: [shoulder, elbow, hand], leg: [hip, knee, ankle, toe?] }
//                                (the first point is replaced by the shoulder/hip joint)
//   legsInFront / armsInFront  – front view: far limbs drawn in front of the torso too
//   ghost, arrows              – movement hints for the still picture
//   anim                       – { keys: [overrides...], dur } keyframes for the animation
//                                (no anim = a gentle breathing hold)
//   form                       – { guide: [p1, p2], mistakes: [{ label, pose: overrides }] }

const F = 118;       // mat surface
const B = F - 8;     // centre line of a torso lying on the mat
const LF = F - 4;    // centre line of a limb resting on the mat

// Reused limb positions
const DB = {
  armUp: [[152, B], [152, 84], [152, 60]],
  armExt: [[152, B], [178, 101], [204, 96]],
  legTable: [[95, B], [95, 76], [64, 76]],
  legTableFar: [[95, B], [99, 76], [68, 76]],
  legExt: [[95, B], [62, 103], [31, 99]],
};
const BD = {
  armSupport: [[142, 77], [142, 96], [143, LF]],
  armSupportFar: [[142, 77], [147, 96], [148, LF]],
  armReach: [[142, 77], [168, 80], [196, 80]],
  armReachFar: [[142, 77], [168, 75], [196, 73]],
  legSupport: [[82, 75], [82, LF], [52, LF]],
  legSupportFar: [[82, 75], [86, LF], [56, LF]],
  legExt: [[82, 75], [50, 75], [20, 75]],
};
const PLANK_HIGH = {
  armSupport: [[165, 79], [166, 97], [167, LF]],
  armSupportFar: [[165, 79], [170, 97], [171, LF]],
  armTap: [[165, 79], [178, 95], [163, 88]],
  armTapFar: [[165, 79], [178, 94], [163, 87]],
};
const BEAR = {
  armSupport: [[148, 79], [148, 97], [149, LF]],
  armSupportFar: [[148, 79], [153, 97], [154, LF]],
  armTap: [[148, 79], [162, 95], [150, 87]],
  armTapFar: [[148, 79], [164, 96], [152, 88]],
};

const POSES = {
  // ---------- Warm-up ----------
  'cat-cow': {
    hip: [85, 70], sh: [145, 72], head: [163, 84], spine: [115, 46], face: 'down',
    near: { arm: [[145, 72], [146, 94], [147, LF]], leg: [[85, 70], [84, LF], [54, LF]] },
    far: { arm: [[145, 72], [150, 94], [152, LF]], leg: [[85, 70], [90, LF], [60, LF]] },
    ghost: [[[88, 76], [115, 90], [142, 78]]],
    arrows: [[[115, 38], [115, 24]], [[115, 98], [115, 108]]],
    anim: { dur: 6, keys: [{}, { spine: [115, 92], head: [166, 62] }] },
  },
  'pelvic-tilt': {
    hip: [100, B], sh: [160, B], head: [177, F - 10], spine: [128, 104], face: 'up',
    near: { arm: [[160, B], [136, LF], [112, LF]], leg: [[100, B], [76, 84], [62, 111], [49, F - 2]] },
    far: { arm: null, leg: [[100, B], [80, 86], [67, 111], [54, F - 2]] },
    arrows: [[[128, 84], [128, 98]]],
    anim: { dur: 4, keys: [{}, { spine: [128, 116] }] },
  },

  // ---------- Anti-extension ----------
  plank: {
    hip: [110, 97], sh: [165, 86], head: [183, 80], face: 'down',
    near: { arm: [[165, 86], [164, LF], [190, LF]], leg: [[110, 97], [77, 104], [46, 110], [41, F - 1]] },
    far: { arm: [[165, 86], [169, LF], [195, LF]], leg: [[110, 97], [78, 103], [48, 109], [44, F - 1]] },
    form: {
      guide: [[36, 112], [196, 79.7]],
      mistakes: [
        { label: 'Hips sagging', pose: { hip: [110, 108] } },
        { label: 'Hips too high', pose: { hip: [108, 80] } },
      ],
    },
  },
  'knee-plank': {
    hip: [122, 99], sh: [168, 86], head: [186, 80], face: 'down',
    near: { arm: [[168, 86], [167, LF], [194, LF]], leg: [[122, 99], [92, LF], [64, 102]] },
    far: { arm: [[168, 86], [172, LF], [198, LF]], leg: [[122, 99], [95, LF], [67, 104]] },
    form: {
      guide: [[88, 115.5], [200, 74.2]],
      mistakes: [{ label: 'Hips sagging', pose: { hip: [122, 109] } }],
    },
  },
  'long-lever-plank': {
    hip: [108, 96], sh: [158, 87], head: [176, 80], face: 'down',
    near: { arm: [[158, 87], [178, LF], [204, LF]], leg: [[108, 96], [76, 103], [46, 110], [41, F - 1]] },
    far: { arm: [[158, 87], [182, LF], [208, LF]], leg: [[108, 96], [77, 102], [48, 109], [44, F - 1]] },
    arrows: [[[160, 66], [182, 66]]],
    form: {
      guide: [[36, 112], [192, 80]],
      mistakes: [{ label: 'Hips sagging', pose: { hip: [108, 107] } }],
    },
  },
  'dead-bug': {
    hip: [95, B], sh: [152, B], head: [169, F - 10], face: 'up',
    near: { arm: DB.armUp, leg: DB.legExt },
    far: { arm: DB.armExt, leg: DB.legTableFar },
    arrows: [[[200, 82], [208, 92]], [[38, 84], [30, 92]]],
    anim: {
      dur: 7,
      keys: [
        {},
        { near: { leg: DB.legTable }, far: { arm: DB.armUp } },
        { near: { arm: DB.armExt, leg: DB.legTable }, far: { arm: DB.armUp, leg: DB.legExt } },
        { near: { leg: DB.legTable }, far: { arm: DB.armUp } },
      ],
    },
    form: {
      guide: [[108, F - 1], [146, F - 1]],
      mistakes: [{ label: 'Lower back arches off the floor', pose: { spine: [124, 94] } }],
    },
  },
  'bear-hold': {
    hip: [88, 77], sh: [148, 79], head: [166, 73], face: 'down',
    near: { arm: BEAR.armSupport, leg: [[88, 77], [96, 105], [66, 110], [60, F - 1]] },
    far: { arm: BEAR.armSupportFar, leg: [[88, 77], [100, 105], [70, 110], [64, F - 1]] },
    form: {
      guide: [[74, 76.5], [160, 79.5]],
      mistakes: [{ label: 'Hips too high', pose: { hip: [90, 62] } }],
    },
  },

  // ---------- Anti-rotation ----------
  'bird-dog': {
    hip: [82, 75], sh: [142, 77], head: [160, 71], face: 'down',
    near: { arm: BD.armSupport, leg: BD.legExt },
    far: { arm: BD.armReachFar, leg: BD.legSupportFar },
    anim: {
      dur: 8,
      keys: [
        {},
        { near: { leg: BD.legSupport }, far: { arm: BD.armSupportFar } },
        { near: { arm: BD.armReach, leg: BD.legSupport }, far: { arm: BD.armSupportFar, leg: [[82, 75], [50, 75], [20, 75]] } },
        { near: { leg: BD.legSupport }, far: { arm: BD.armSupportFar } },
      ],
    },
    form: {
      guide: [[14, 75], [204, 73]],
      mistakes: [{ label: 'Leg too high, lower back arches', pose: { spine: [112, 90], near: { leg: [[82, 75], [54, 58], [28, 41]] } } }],
    },
  },
  'shoulder-taps': {
    hip: [106, 94], sh: [165, 79], head: [183, 73], face: 'down',
    near: { arm: PLANK_HIGH.armTap, leg: [[106, 94], [75, 102], [46, 110], [41, F - 1]] },
    far: { arm: PLANK_HIGH.armSupportFar, leg: [[106, 94], [77, 101], [48, 109], [44, F - 1]] },
    arrows: [[[198, 104], [198, 90], [190, 82]]],
    anim: {
      dur: 3,
      keys: [
        {},
        { near: { arm: PLANK_HIGH.armSupport } },
        { near: { arm: PLANK_HIGH.armSupport }, far: { arm: PLANK_HIGH.armTapFar } },
        { near: { arm: PLANK_HIGH.armSupport } },
      ],
    },
  },
  'bear-shoulder-taps': {
    hip: [88, 77], sh: [148, 79], head: [166, 73], face: 'down',
    near: { arm: BEAR.armTap, leg: [[88, 77], [96, 105], [66, 110], [60, F - 1]] },
    far: { arm: BEAR.armSupportFar, leg: [[88, 77], [100, 105], [70, 110], [64, F - 1]] },
    arrows: [[[182, 104], [182, 90], [174, 82]]],
    anim: {
      dur: 3,
      keys: [
        {},
        { near: { arm: BEAR.armSupport } },
        { near: { arm: BEAR.armSupport }, far: { arm: BEAR.armTapFar } },
        { near: { arm: BEAR.armSupport } },
      ],
    },
  },
  'plank-up-downs': {
    hip: [108, 94], sh: [165, 79], head: [183, 73], face: 'down',
    near: { arm: PLANK_HIGH.armSupport, leg: [[108, 94], [76, 102], [46, 110], [41, F - 1]] },
    far: { arm: PLANK_HIGH.armSupportFar, leg: [[108, 94], [78, 101], [48, 109], [44, F - 1]] },
    ghost: [[[165, 89], [164, LF], [190, LF]]],
    arrows: [[[200, 110], [200, 86]], [[208, 86], [208, 110]]],
    anim: {
      dur: 4,
      keys: [{}, {
        sh: [165, 86], hip: [110, 97], head: [183, 80],
        near: { arm: [[165, 86], [164, LF], [190, LF]] }, far: { arm: [[165, 86], [169, LF], [195, LF]] },
      }],
    },
  },

  // ---------- Lateral (front view: the athlete faces you) ----------
  'side-plank': {
    view: 'front', hip: [105, 97], sh: [165, 81], head: [182, 76], face: 'viewer',
    near: { arm: [[162, 71], [161, 46], [160, 22]], leg: [[103, 90], [74, 99], [45, 106], [40, 107]] },
    far: { arm: [[168, 91], [168, LF], [184, LF]], leg: [[107, 104], [76, 108], [46, 113], [41, 116]] },
    form: {
      guide: [[34, 112.7], [196, 73.5]],
      mistakes: [{ label: 'Hips dropping', pose: { hip: [105, 108] } }],
    },
  },
  'knee-side-plank': {
    view: 'front', hip: [112, 99], sh: [165, 81], head: [182, 76], face: 'viewer',
    near: { arm: [[162, 71], [162, 46], [161, 22]], leg: [[110, 92], [84, 104], [73, 95]] },
    far: { arm: [[168, 91], [168, LF], [184, LF]], leg: [[114, 106], [86, LF], [76, 104]] },
  },
  'side-plank-leg-lift': {
    view: 'front', hip: [105, 97], sh: [165, 81], head: [182, 76], face: 'viewer',
    near: { arm: [[162, 71], [146, 76], [124, 84]], leg: [[103, 90], [74, 82], [45, 68]] },
    far: { arm: [[168, 91], [168, LF], [184, LF]], leg: [[107, 104], [76, 108], [46, 113], [41, 116]] },
    ghost: [[[103, 90], [74, 99], [45, 106]]],
    arrows: [[[30, 100], [30, 74]]],
    anim: { dur: 3, keys: [{}, { near: { leg: [[103, 90], [74, 99], [45, 106]] } }] },
  },

  // ---------- Flexion ----------
  'heel-taps': {
    hip: [95, B], sh: [152, B], head: [169, F - 10], face: 'up',
    near: { arm: [[152, B], [128, LF], [104, LF]], leg: DB.legTable },
    far: { arm: null, leg: DB.legTableFar },
    ghost: [[[95, 76], [72, 106]]],
    arrows: [[[56, 82], [56, 104]]],
    anim: {
      dur: 4.5,
      keys: [
        {},
        { near: { leg: [[95, B], [95, 76], [74, 106]] } },
        {},
        { far: { leg: [[95, B], [99, 76], [78, 106]] } },
      ],
    },
  },
  'hollow-hold': {
    hip: [98, 107], sh: [148, 96], head: [163, 87], spine: [124, 120], face: 'up',
    near: { arm: [[148, 96], [172, 100], [198, 97]], leg: [[98, 107], [66, 100], [33, 92]] },
    far: { arm: [[148, 96], [171, 86], [196, 78]], leg: [[98, 107], [67, 102], [35, 95]] },
    form: {
      guide: [[108, F - 1], [140, F - 1]],
      mistakes: [{ label: 'Lower back lifts off the floor', pose: { spine: [124, 96] } }],
    },
  },
  'hollow-rocks': {
    hip: [98, 107], sh: [148, 96], head: [163, 87], spine: [124, 120], face: 'up',
    near: { arm: [[148, 96], [172, 100], [198, 97]], leg: [[98, 107], [66, 100], [33, 92]] },
    far: { arm: [[148, 96], [171, 86], [196, 78]], leg: [[98, 107], [67, 102], [35, 95]] },
    arrows: [[[146, 127], [123, 130], [100, 127]], [[100, 127], [123, 130], [146, 127]]],
    anim: { dur: 2.4, keys: [{ rot: -7 }, { rot: 7 }] },
  },
  'reverse-crunch': {
    hip: [112, 104], sh: [165, B], head: [182, F - 10], face: 'up',
    near: { arm: [[165, B], [140, LF], [115, LF]], leg: [[112, 104], [128, 74], [100, 62]] },
    far: { arm: null, leg: [[112, 104], [131, 76], [104, 65]] },
    ghost: [[[108, F - 6], [88, 80], [58, 82]]],
    arrows: [[[68, 70], [90, 54]]],
    anim: {
      dur: 4,
      keys: [{}, { hip: [110, 111], near: { leg: [[110, 111], [88, 80], [58, 82]] }, far: { leg: [[110, 111], [91, 82], [61, 84]] } }],
    },
  },
  'v-ups': {
    hip: [112, F - 7], sh: [142, 72], head: [152, 57], face: 'left',
    near: { arm: [[142, 72], [120, 60], [98, 49]], leg: [[112, F - 7], [88, 82], [64, 51]] },
    far: { arm: [[142, 72], [122, 62], [100, 52]], leg: [[112, F - 7], [91, 83], [67, 53]] },
    arrows: [[[30, 104], [36, 84], [48, 66]], [[212, 104], [204, 84], [190, 68]]],
    anim: {
      dur: 4,
      keys: [{}, {
        hip: [112, B], sh: [168, B], head: [186, F - 10], face: 'up',
        near: { arm: [[168, B], [194, 107], [220, 104]], leg: [[112, B], [78, 110], [44, 108]] },
        far: { arm: [[168, B], [196, 109], [222, 107]], leg: [[112, B], [79, 111], [46, 110]] },
      }],
    },
  },

  // ---------- Back & glutes ----------
  'glute-bridge': {
    hip: [110, 80], sh: [165, B], head: [182, F - 10], face: 'up',
    near: { arm: [[165, B], [140, LF], [115, LF]], leg: [[110, 80], [74, 70], [66, 109], [52, F - 2]] },
    far: { arm: null, leg: [[110, 80], [78, 72], [71, 109], [57, F - 2]] },
    arrows: [[[112, 106], [112, 92]]],
    anim: {
      dur: 4,
      keys: [{}, { hip: [110, B], near: { leg: [[110, B], [76, 82], [66, 109], [52, F - 2]] }, far: { leg: [[110, B], [80, 84], [71, 109], [57, F - 2]] } }],
    },
    form: {
      guide: [[66, 66.5], [172, 113]],
      mistakes: [{ label: 'Hips too low', pose: { hip: [110, 96] } }],
    },
  },
  'single-leg-bridge': {
    hip: [110, 80], sh: [165, B], head: [182, F - 10], face: 'up',
    near: { arm: [[165, B], [140, LF], [115, LF]], leg: [[110, 80], [74, 70], [39, 60]] },
    far: { arm: null, leg: [[110, 80], [78, 72], [71, 109], [57, F - 2]] },
    arrows: [[[122, 106], [122, 92]]],
    anim: {
      dur: 4,
      keys: [{}, { hip: [110, B], near: { leg: [[110, B], [82, 89], [54, 68]] }, far: { leg: [[110, B], [80, 84], [71, 109], [57, F - 2]] } }],
    },
  },
  'superman-hold': {
    hip: [100, 108], sh: [152, 100], head: [170, 91], face: 'down',
    near: { arm: [[152, 100], [178, 101], [204, 99]], leg: [[100, 108], [66, 103], [33, 97]] },
    far: { arm: [[152, 100], [178, 91], [204, 84]], leg: [[100, 108], [67, 105], [35, 100]] },
    form: {
      guide: [[96, 108.6], [196, 93.2]],
      mistakes: [{ label: 'Head cranked up — keep your neck long', pose: { head: [164, 81] } }],
    },
  },
  swimmers: {
    hip: [100, 108], sh: [152, 100], head: [170, 91], face: 'down',
    near: { arm: [[152, 100], [178, 103], [204, 104]], leg: [[100, 108], [66, 105], [33, 103]] },
    far: { arm: [[152, 100], [177, 87], [202, 75]], leg: [[100, 108], [67, 100], [35, 91]] },
    arrows: [[[216, 72], [216, 96]], [[22, 86], [22, 108]]],
    anim: {
      dur: 1.6,
      keys: [{}, {
        near: { arm: [[152, 100], [178, 97], [204, 91]], leg: [[100, 108], [66, 99], [33, 91]] },
        far: { arm: [[152, 100], [180, 101], [206, 100]], leg: [[100, 108], [67, 106], [35, 104]] },
      }],
    },
  },
  'prone-y-raise': {
    hip: [100, 108], sh: [150, 98], head: [168, 91], face: 'down',
    near: { arm: [[150, 98], [167, 80], [184, 63]], leg: [[100, 108], [66, 103], [33, 97]] },
    far: { arm: [[150, 98], [171, 83], [192, 68]], leg: [[100, 108], [67, 105], [35, 100]] },
    anim: {
      dur: 4,
      keys: [{}, {
        sh: [150, 104], head: [168, 98],
        near: { arm: [[150, 104], [174, 108], [198, 110]], leg: [[100, 108], [66, 109], [33, 110]] },
        far: { arm: [[150, 104], [176, 109], [200, 111]], leg: [[100, 108], [67, 110], [35, 111]] },
      }],
    },
  },

  // ---------- Rotation ----------
  'knee-windshield-wipers': {
    hip: [95, B], sh: [152, B], head: [169, F - 10], face: 'up',
    near: { arm: [[152, B], [140, LF], [124, LF]], leg: [[95, B], [95, 74], [64, 74]] },
    far: { arm: null, leg: [[95, B], [99, 74], [68, 74]] },
    ghost: [[[95, B], [72, 90], [46, 94]]],
    arrows: [[[58, 62], [42, 68], [33, 82]]],
    anim: { dur: 4, keys: [{}, { near: { leg: [[95, B], [76, 90], [48, 94]] }, far: { leg: [[95, B], [79, 92], [51, 96]] } }] },
  },
  'windshield-wipers': {
    hip: [100, B], sh: [157, B], head: [174, F - 10], face: 'up',
    near: { arm: [[157, B], [145, LF], [129, LF]], leg: [[100, B], [100, 72], [100, 38]] },
    far: { arm: null, leg: [[100, B], [104, 72], [104, 38]] },
    ghost: [[[100, B], [68, 90], [41, 70]]],
    arrows: [[[86, 30], [62, 36], [45, 54]]],
    anim: { dur: 4.5, keys: [{}, { near: { leg: [[100, B], [72, 86], [44, 64]] }, far: { leg: [[100, B], [75, 88], [47, 66]] } }] },
  },
  'russian-twist': {
    view: 'front', legsInFront: true, armsInFront: true, zoom: 1.3,
    hip: [120, 104], sh: [125, 65], head: [129, 48], face: 'viewer',
    near: { arm: [[130, 64], [148, 82], [158, 104]], leg: [[128, 104], [142, 86], [138, 111], [143, 116]] },
    far: { arm: [[110, 64], [134, 86], [154, 104]], leg: [[112, 104], [98, 86], [102, 111], [97, 116]] },
    arrows: [[[104, 30], [120, 25], [136, 30]], [[136, 30], [120, 25], [104, 30]]],
    anim: {
      dur: 3,
      keys: [{}, {
        sh: [115, 65], head: [111, 48],
        near: { arm: [[130, 64], [106, 86], [86, 104]] }, far: { arm: [[110, 64], [92, 82], [82, 104]] },
      }],
    },
  },
  'side-plank-reach': {
    view: 'front', hip: [105, 97], sh: [165, 81], head: [182, 76], face: 'viewer',
    near: { arm: [[162, 71], [150, 100], [126, 107]], leg: [[103, 90], [74, 99], [45, 106], [40, 107]] },
    far: { arm: [[168, 91], [168, LF], [184, LF]], leg: [[107, 104], [76, 108], [46, 113], [41, 116]] },
    ghost: [[[162, 71], [161, 46], [160, 22]]],
    arrows: [[[150, 26], [138, 50], [134, 76]]],
    anim: { dur: 4, keys: [{}, { near: { arm: [[162, 71], [161, 46], [160, 22]] } }] },
  },
};

// ---------------------------------------------------------------------------
// Vector helpers
// ---------------------------------------------------------------------------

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
const clamp01 = v => Math.min(1, Math.max(0, v));

// ---------------------------------------------------------------------------
// Athlete appearance (chosen in Settings)
// ---------------------------------------------------------------------------

export const AVATAR_OPTIONS = {
  skin: { fair: '#f3d2b8', light: '#e8b892', medium: '#c99267', tan: '#a8714a', deep: '#6f4631' },
  hair: { black: '#1f1a17', brown: '#4a3223', blonde: '#caa35e', red: '#8c3c1f', grey: '#a2a2a2' },
  hairStyle: { short: 'Short', ponytail: 'Ponytail', bun: 'Bun' },
  shirt: { blue: '#4f8cff', green: '#2fb47c', red: '#e85b5b', purple: '#8b6cf0', orange: '#f29338', black: '#3b4049' },
};
export const DEFAULT_AVATAR = { skin: 'light', hair: 'brown', hairStyle: 'short', shirt: 'blue' };

function hexToHsl(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}
function hslToHex(h, s, l) {
  const f = n => {
    const k = (n + h * 12) % 12;
    const a = s * Math.min(l, 1 - l);
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
const tone = (hex, dl, ds = 0) => { const [h, s, l] = hexToHsl(hex); return hslToHex(h, clamp01(s + ds), clamp01(l + dl)); };
const nearPal = hex => ({ shade: tone(hex, -0.13, 0.03), base: hex, light: tone(hex, 0.06) });
const farPal = hex => ({ shade: tone(hex, -0.22), base: tone(hex, -0.12), light: tone(hex, -0.07) });

let COLORS;
let avatar = { ...DEFAULT_AVATAR };

export function setAvatar(a = {}) {
  avatar = { ...DEFAULT_AVATAR, ...a };
  const O = AVATAR_OPTIONS;
  const skin = O.skin[avatar.skin] || O.skin.light;
  const shirt = O.shirt[avatar.shirt] || O.shirt.blue;
  const hair = O.hair[avatar.hair] || O.hair.brown;
  const shorts = '#566377', shoe = '#f1f4f8';
  COLORS = {
    near: { skin: nearPal(skin), shirt: nearPal(shirt), shorts: nearPal(shorts), shoe: { shade: '#9aa6b6', base: shoe, light: '#ffffff' }, hair: nearPal(hair), ear: tone(skin, -0.07) },
    far: { skin: farPal(skin), shirt: farPal(shirt), shorts: farPal(shorts), shoe: { shade: '#707b8a', base: '#a3aebc', light: '#b8c2ce' } },
    mat: '#2c3a4c',
    matEdge: '#3d4f66',
  };
}
setAvatar();

// ---------------------------------------------------------------------------
// Drawing primitives
// ---------------------------------------------------------------------------

const FACE = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const faceVec = p => (Array.isArray(p.face) ? unit(p.face) : FACE[p.face]);

const LIGHT = unit([-0.35, -1]); // light comes from the top left
const towardLight = n => (dot(n, LIGHT) >= 0 ? n : mul(n, -1));
const circle = (c, r, fill) => `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(r)}"${fill ? ` fill="${fill}"` : ''}/>`;

function seg(a, b, w1, w2, fill) {
  const n = mul(perp(unit(sub(b, a))), 0.5);
  const quad = [add(a, mul(n, w1)), add(b, mul(n, w2)), sub(b, mul(n, w2)), sub(a, mul(n, w1))];
  return `<g fill="${fill}">${circle(a, w1 / 2)}${circle(b, w2 / 2)}<polygon points="${quad.map(pt).join(' ')}"/></g>`;
}

// Shading: a narrower, lighter copy shifted toward the light stays inside the outline.
const LAYERS = [
  { tone: 'shade', scale: 1, shift: 0 },
  { tone: 'base', scale: 0.7, shift: 0.13 },
  { tone: 'light', scale: 0.3, shift: 0.22 },
];
function shadedSegs(list, pal) {
  return LAYERS.map(({ tone: t, scale, shift }) => list.map(([a, b, w1, w2]) => {
    const n = towardLight(perp(unit(sub(b, a))));
    return seg(add(a, mul(n, w1 * shift)), add(b, mul(n, w2 * shift)), w1 * scale, w2 * scale, pal[t]);
  }).join('')).join('');
}

// Torso half-widths along the spine (t = 0 at the hip, 1 at the shoulders).
const PROFILE_T = [0, 0.25, 0.5, 0.78, 1];
const PROFILE = {
  front: [7.5, 7, 7.5, 9.5, 7],
  back: [9.5, 7.5, 7, 8.5, 7],
  wide: [9.5, 8.4, 9, 11.2, 11],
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
const chestBump = t => Math.max(0, 1 - Math.abs(t - 0.72) / 0.3);

function spineAt(p, t) {
  return p.spine
    ? add(add(mul(p.hip, (1 - t) ** 2), mul(p.spine, 2 * (1 - t) * t)), mul(p.sh, t * t))
    : lerp(p.hip, p.sh, t);
}

function torsoSamples(p, from, to, steps = 16) {
  const fv = faceVec(p);
  const front = p.view === 'front';
  const breath = (p._breath || 0) * 1.3;
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    const c = spineAt(p, t);
    const tan = unit(sub(spineAt(p, Math.min(1, t + 0.01)), spineAt(p, Math.max(0, t - 0.01))));
    let n = perp(tan);
    let fw, bw;
    if (!front && fv) {
      if (dot(n, fv) < 0) n = mul(n, -1);
      fw = profileAt(PROFILE.front, t) + breath * chestBump(t);
      bw = profileAt(PROFILE.back, t);
    } else {
      fw = bw = profileAt(PROFILE.wide, t) + breath * 0.5 * chestBump(t);
    }
    out.push({ center: add(c, mul(n, (fw - bw) / 2)), n, half: (fw + bw) / 2, t });
  }
  return out;
}

function shadedTorso(p, from, to, pal) {
  const samples = torsoSamples(p, from, to);
  return LAYERS.map(({ tone: t, scale, shift }) => {
    const a = [], b = [];
    for (const { center, n, half } of samples) {
      const c = add(center, mul(towardLight(n), half * 2 * shift));
      a.push(add(c, mul(n, half * scale)));
      b.push(sub(c, mul(n, half * scale)));
    }
    return `<polygon fill="${pal[t]}" points="${[...a, ...b.reverse()].map(pt).join(' ')}"/>`;
  }).join('');
}

// Side direction for front-view poses: 'near' limbs attach on the upper / right side.
function sideNormal(p) {
  const n = perp(unit(sub(p.sh, p.hip)));
  return dot(n, [0.3, -1]) >= 0 ? n : mul(n, -1);
}
function joints(p) {
  if (p.view !== 'front') return { shNear: p.sh, shFar: p.sh, hipNear: p.hip, hipFar: p.hip };
  const n = sideNormal(p);
  return {
    shNear: add(p.sh, mul(n, 10)), shFar: sub(p.sh, mul(n, 10)),
    hipNear: add(p.hip, mul(n, 7)), hipFar: sub(p.hip, mul(n, 7)),
  };
}
const rooted = (limb, root) => (limb ? [root, ...limb.slice(1)] : null);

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
  const f = p.view === 'front' ? null : faceVec(p);
  const lightOff = (c, k) => add(c, mul(LIGHT, k));
  const ball = (c, r, pal) => circle(c, r, pal.shade) + circle(lightOff(c, r * 0.16), r * 0.8, pal.base)
    + circle(lightOff(c, r * 0.45), r * 0.28, pal.light);
  const eye = c => circle(c, 1.15, '#2a1d17');

  if (!f) {
    // Front view: face towards you, hair on top.
    const side = perp(crown);
    const hairC = add(p.head, mul(crown, 1.8));
    const faceC = sub(p.head, mul(crown, 0.6));
    const extra = avatar.hairStyle === 'bun' ? ball(add(p.head, mul(crown, 10.5)), 4.6, hair)
      : avatar.hairStyle === 'ponytail' ? ball(add(add(p.head, mul(crown, 6)), mul(side, -8.5)), 3.8, hair) : '';
    const eyeBase = add(faceC, mul(crown, 0.8));
    return extra + ball(hairC, 9.6, hair) + ball(faceC, 8.8, skin)
      + eye(add(eyeBase, mul(side, 3.2))) + eye(sub(eyeBase, mul(side, 3.2)));
  }
  const back = mul(f, -1);
  const hairC = add(p.head, add(mul(back, 1.7), mul(crown, 1.2)));
  const faceC = add(p.head, add(mul(f, 1.1), mul(crown, -0.3)));
  const nose = add(p.head, add(mul(f, 9.4), mul(crown, -0.5)));
  const ear = add(p.head, add(mul(back, 0.8), mul(crown, -0.6)));
  let extra = '';
  if (avatar.hairStyle === 'bun') extra = ball(add(p.head, add(mul(back, 7.5), mul(crown, 6))), 4.6, hair);
  if (avatar.hairStyle === 'ponytail') {
    const start = add(p.head, add(mul(back, 7.5), mul(crown, 3)));
    // falls back along the neck, pulled a little by gravity, and never through the mat
    let end = add(start, mul(unit(add(add(mul(back, 0.6), mul(crown, -0.8)), [0, 0.45])), 13));
    if (end[1] > F - 3) end = [end[0] - (end[1] - (F - 3)), F - 3];
    extra = shadedSegs([[start, end, 6.5, 3]], hair);
  }
  return extra + ball(hairC, 9.6, hair) + ball(faceC, 8.8, skin)
    + circle(nose, 1.9, skin.base)
    + circle(ear, 1.9, COLORS.near.ear)
    + eye(add(p.head, add(mul(f, 5.6), mul(crown, 2))));
}

// Soft shadows on the mat wherever the body is close to it.
function contactShadows(p, j) {
  const pts = [];
  for (const side of [p.near, p.far]) for (const limb of [side.arm, side.leg]) if (limb) pts.push(...limb.slice(1));
  pts.push(j.hipNear, j.hipFar);
  for (let i = 0; i <= 12; i++) pts.push(spineAt(p, i / 12));
  const xs = pts.filter(([, y]) => y >= F - 13).map(([x]) => Math.round(x / 6) * 6);
  return [...new Set(xs)].map(x => `<ellipse cx="${x}" cy="${F + 2}" rx="9" ry="2.6" fill="#000" opacity="0.32"/>`).join('');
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
  const head = [end, add(tipBase, mul(n, 4)), sub(tipBase, mul(n, 4))];
  return `<polyline class="arrow" points="${[...p.slice(0, -1), tipBase].map(pt).join(' ')}"/>`
    + `<polygon class="arrowhead" points="${head.map(pt).join(' ')}"/>`;
}

// ---------------------------------------------------------------------------
// Muscles
// ---------------------------------------------------------------------------

function band(p, from, to, side, depth) {
  const s = torsoSamples(p, from, to, 10);
  const outer = [], inner = [];
  for (const { center, n, half } of s) {
    if (side === 'front') { outer.push(add(center, mul(n, half))); inner.push(add(center, mul(n, half * (1 - 2 * depth)))); }
    if (side === 'back') { outer.push(sub(center, mul(n, half))); inner.push(sub(center, mul(n, half * (1 - 2 * depth)))); }
    if (side === 'mid') { outer.push(add(center, mul(n, half * depth))); inner.push(sub(center, mul(n, half * depth))); }
  }
  return `<polygon points="${[...outer, ...inner.reverse()].map(pt).join(' ')}"/>`;
}

function muscleOverlay(p, list, j) {
  const front = p.view === 'front';
  const parts = [];
  for (const m of list) {
    if (m === 'abs') parts.push(front ? band(p, 0.3, 0.8, 'mid', 0.32) : band(p, 0.32, 0.8, 'front', 0.45));
    if (m === 'deep') parts.push(front ? band(p, 0.1, 0.42, 'mid', 0.45) : band(p, 0.12, 0.42, 'front', 0.55));
    if (m === 'obliques') parts.push(front ? band(p, 0.28, 0.66, 'front', 0.3) + band(p, 0.28, 0.66, 'back', 0.3) : band(p, 0.28, 0.66, 'mid', 0.55));
    if (m === 'lowerBack' && !front) parts.push(band(p, 0.16, 0.55, 'back', 0.45));
    if (m === 'glutes') parts.push(front ? '' : band(p, 0, 0.28, 'back', 0.6));
    if (m === 'hipFlexors' && !front) parts.push(band(p, 0, 0.2, 'front', 0.5));
    if (m === 'shoulders') parts.push(circle(j.shNear, 6.5) + (front ? circle(j.shFar, 6.5) : ''));
  }
  return `<g class="muscles" filter="url(#fig-soft-sm)">${parts.join('')}</g>`;
}

// ---------------------------------------------------------------------------
// Poses: merging overrides and interpolating keyframes
// ---------------------------------------------------------------------------

function mergePose(base, over = {}) {
  const out = { ...base, ...over };
  for (const side of ['near', 'far']) out[side] = { ...base[side], ...(over[side] || {}) };
  return out;
}

function lerpValue(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b) && a.length === b.length) return a.map((v, i) => lerpValue(v, b[i], t));
  return t < 0.5 ? a : b;
}

function lerpPose(a, b, t) {
  const out = { ...a };
  for (const k of ['hip', 'sh', 'head', 'spine', 'rot', '_breath']) {
    if (a[k] !== undefined || b[k] !== undefined) {
      const av = a[k] ?? (k === 'spine' ? lerp(a.hip, a.sh, 0.5) : k === 'rot' || k === '_breath' ? 0 : b[k]);
      const bv = b[k] ?? (k === 'spine' ? lerp(b.hip, b.sh, 0.5) : k === 'rot' || k === '_breath' ? 0 : a[k]);
      out[k] = lerpValue(av, bv, t);
    }
  }
  if (a.face !== b.face && a.view !== 'front') {
    const fa = faceVec(a), fb = faceVec(b);
    out.face = fa && fb ? unit(lerp(fa, fb, t)) : a.face;
  }
  for (const side of ['near', 'far']) {
    out[side] = {};
    for (const limb of ['arm', 'leg']) out[side][limb] = lerpValue(a[side][limb], b[side][limb], t);
  }
  return out;
}

const ease = t => (1 - Math.cos(Math.PI * t)) / 2;
const BREATHE = { dur: 4, keys: [{ _breath: 0 }, { _breath: 1 }] };

function poseAt(base, anim, phase) {
  const keys = anim.keys.map(k => mergePose(base, k));
  const n = keys.length;
  const x = phase * n;
  const i = Math.floor(x) % n;
  const s = x - Math.floor(x);
  const moving = anim === BREATHE ? 1 : 0.72; // move, then hold briefly at each key
  return lerpPose(keys[i], keys[(i + 1) % n], ease(Math.min(1, s / moving)));
}

// ---------------------------------------------------------------------------
// Figure SVG
// ---------------------------------------------------------------------------

function renderSvg(p, opts = {}) {
  const near = COLORS.near, far = COLORS.far;
  const j = joints(p);
  const nearArm = rooted(p.near.arm, j.shNear), farArm = rooted(p.far.arm, j.shFar);
  const nearLeg = rooted(p.near.leg, j.hipNear), farLeg = rooted(p.far.leg, j.hipFar);
  const cues = !opts.hideCues;
  const body = [
    !p.armsInFront ? drawArm(farArm, far) : '',
    !p.legsInFront ? drawLeg(farLeg, far) : '',
    cues ? (p.ghost || []).map(drawGhost).join('') : '',
    shadedSegs([[p.sh, lerp(p.sh, p.head, 0.75), 6.5, 6]], near.skin),
    shadedTorso(p, 0, 1, near.shirt),
    shadedTorso(p, 0, 0.3, near.shorts),
    p.legsInFront ? drawLeg(farLeg, far) : '',
    drawLeg(nearLeg, near),
    drawHead(p),
    p.armsInFront ? drawArm(farArm, far) : '',
    drawArm(nearArm, near),
    opts.muscles ? muscleOverlay(p, opts.muscles, j) : '',
  ].join('');
  const rot = p.rot ? ` transform="rotate(${r1(p.rot)} 124 112)"` : '';
  const z = p.zoom || 1;
  const zoom = z !== 1 ? ` transform="translate(${r1(120 * (1 - z))} ${r1(F * (1 - z))}) scale(${z})"` : '';
  const guide = opts.guide
    ? `<line class="guide ${opts.guideBad ? 'bad' : ''}" x1="${opts.guide[0][0]}" y1="${opts.guide[0][1]}" x2="${opts.guide[1][0]}" y2="${opts.guide[1][1]}"/>`
    : '';
  const badge = opts.badge
    ? `<g class="badge-mark ${opts.badge}"><circle cx="16" cy="16" r="10"/>${opts.badge === 'ok'
      ? '<polyline points="11,16 15,20 21,12"/>' : '<path d="M12 12 L20 20 M20 12 L12 20"/>'}</g>`
    : '';
  return `
    <svg class="fig ${opts.cls || ''}" viewBox="0 0 240 132" role="img" aria-label="Illustration">
      <defs>
        <filter id="fig-soft" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="1.8"/></filter>
        <filter id="fig-soft-sm"><feGaussianBlur stdDeviation="1.2"/></filter>
      </defs>
      <g${opts.mirror ? ' transform="translate(240 0) scale(-1 1)"' : ''}>
        <rect x="10" y="${F + 1}" width="220" height="6" rx="3" fill="${COLORS.mat}"/>
        <rect x="10" y="${F + 1}" width="220" height="1.5" rx="0.75" fill="${COLORS.matEdge}"/>
        <g${zoom}>
          <g filter="url(#fig-soft)">${contactShadows(p, j)}</g>
          <g${rot}>${body}</g>
          ${guide}
          ${cues ? (p.arrows || []).map(drawArrow).join('') : ''}
        </g>
      </g>
      ${badge}
    </svg>`;
}

export const hasFigure = id => id in POSES;

// Still picture. opts: mirror, cls, muscles (list), hideCues.
export function figure(id, opts = {}) {
  const p = POSES[id];
  return p ? renderSvg(p, opts) : '';
}

// Do / don't pictures for exercises where form matters most.
export function formExamples(id, { mirror = false } = {}) {
  const p = POSES[id];
  if (!p || !p.form) return [];
  const { guide, mistakes } = p.form;
  return [
    { ok: true, label: 'Do', svg: renderSvg(p, { mirror, guide, badge: 'ok', hideCues: true }) },
    ...mistakes.map(m => ({
      ok: false, label: m.label,
      svg: renderSvg(mergePose(p, m.pose), { mirror, guide, guideBad: true, badge: 'bad', hideCues: true }),
    })),
  ];
}

// ---------------------------------------------------------------------------
// Animation: one shared loop redraws every .fig-anim element on the page.
// Phases follow the clock, so a screen that re-renders keeps a smooth animation.
// ---------------------------------------------------------------------------

const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
let looping = false;
let lastFrame = 0;

function tick(now) {
  const els = document.querySelectorAll('.fig-anim');
  if (!els.length) { looping = false; return; }
  if (now - lastFrame > 33) {
    lastFrame = now;
    els.forEach(el => {
      const base = POSES[el.dataset.fig];
      if (!base) return;
      const anim = base.anim || BREATHE;
      const phase = ((now / 1000) % anim.dur) / anim.dur;
      el.innerHTML = renderSvg(poseAt(base, anim, phase), { mirror: el.dataset.mirror === '1', hideCues: true });
    });
  }
  requestAnimationFrame(tick);
}

export function animatedFigure(id, opts = {}) {
  if (!POSES[id]) return '';
  if (reducedMotion || typeof window === 'undefined') return figure(id, opts);
  if (!looping) { looping = true; requestAnimationFrame(tick); }
  return `<div class="fig-anim" data-fig="${id}" data-mirror="${opts.mirror ? 1 : 0}">${figure(id, { ...opts, hideCues: true })}</div>`;
}
