// Sports and what their core needs most.
//
// weights: how much each core function matters for the sport (0 = skip, 3 = key).
//          Sessions get more exercises from the heavy-weighted functions.
// prefer:  exercises that suit the sport best; picked first within a function.
// why:     shown to the athlete when choosing.

export const SPORTS = {
  general: {
    name: 'General fitness',
    why: 'A balanced mix of all core functions.',
    weights: { 'anti-extension': 1, 'anti-rotation': 1, lateral: 1, flexion: 1, extension: 1, rotation: 1 },
    prefer: [],
  },
  running: {
    name: 'Running',
    why: 'Keep your pelvis level on every stride: side planks, single-leg bridges and anti-rotation work.',
    weights: { 'anti-extension': 2, 'anti-rotation': 3, lateral: 3, flexion: 1, extension: 3, rotation: 0 },
    prefer: ['single-leg-bridge', 'glute-bridge', 'side-plank', 'knee-side-plank', 'side-plank-leg-lift', 'bird-dog', 'dead-bug', 'shoulder-taps'],
  },
  cycling: {
    name: 'Cycling',
    why: 'A strong, pain-free back in the saddle and a stiff trunk to push power into the pedals.',
    weights: { 'anti-extension': 3, 'anti-rotation': 2, lateral: 2, flexion: 1, extension: 3, rotation: 0 },
    prefer: ['superman-hold', 'swimmers', 'prone-y-raise', 'glute-bridge', 'single-leg-bridge', 'plank', 'dead-bug', 'bird-dog'],
  },
  triathlon: {
    name: 'Triathlon',
    why: 'One core for three sports: a streamlined body in the water, a back that lasts in the aero position, and a stable pelvis on tired legs.',
    weights: { 'anti-extension': 3, 'anti-rotation': 3, lateral: 2, flexion: 2, extension: 3, rotation: 1 },
    prefer: ['hollow-hold', 'swimmers', 'superman-hold', 'single-leg-bridge', 'glute-bridge', 'side-plank', 'bird-dog', 'dead-bug', 'plank', 'long-lever-plank'],
  },
  football: {
    name: 'Football',
    why: 'Sprinting, cutting and kicking: hip and side stability (helps protect groin and hamstrings) and control of rotation.',
    weights: { 'anti-extension': 2, 'anti-rotation': 3, lateral: 3, flexion: 1, extension: 2, rotation: 2 },
    prefer: ['side-plank-leg-lift', 'side-plank', 'knee-side-plank', 'single-leg-bridge', 'shoulder-taps', 'plank-up-downs', 'bird-dog', 'russian-twist', 'dead-bug'],
  },
  volleyball: {
    name: 'Volleyball',
    why: 'A powerful arm swing for spikes and serves (rotation and fast flexion), and a stable trunk for jumping and landing.',
    weights: { 'anti-extension': 2, 'anti-rotation': 2, lateral: 2, flexion: 2, extension: 2, rotation: 3 },
    prefer: ['russian-twist', 'side-plank-reach', 'v-ups', 'hollow-rocks', 'reverse-crunch', 'plank', 'dead-bug', 'swimmers', 'single-leg-bridge', 'side-plank'],
  },
  racket: {
    name: 'Tennis & padel',
    why: 'Powerful, controlled rotation for your strokes and side stability for quick changes of direction.',
    weights: { 'anti-extension': 1, 'anti-rotation': 3, lateral: 2, flexion: 1, extension: 2, rotation: 3 },
    prefer: ['russian-twist', 'side-plank-reach', 'knee-windshield-wipers', 'windshield-wipers', 'shoulder-taps', 'bear-shoulder-taps', 'bird-dog', 'side-plank', 'swimmers'],
  },
  golf: {
    name: 'Golf',
    why: 'A repeatable, powerful rotation in your swing and a back that tolerates it.',
    weights: { 'anti-extension': 1, 'anti-rotation': 3, lateral: 1, flexion: 0, extension: 2, rotation: 3 },
    prefer: ['knee-windshield-wipers', 'russian-twist', 'side-plank-reach', 'windshield-wipers', 'bird-dog', 'shoulder-taps', 'glute-bridge', 'superman-hold'],
  },
  swimming: {
    name: 'Swimming',
    why: 'A tight, streamlined body position (hollow body) and back strength for every stroke.',
    weights: { 'anti-extension': 3, 'anti-rotation': 2, lateral: 1, flexion: 2, extension: 2, rotation: 1 },
    prefer: ['hollow-hold', 'hollow-rocks', 'swimmers', 'superman-hold', 'prone-y-raise', 'dead-bug', 'plank', 'long-lever-plank'],
  },
  climbing: {
    name: 'Climbing',
    why: 'Keep your feet on the wall on steep ground: strong flexion (hollow, leg raises) and full-body tension.',
    weights: { 'anti-extension': 3, 'anti-rotation': 1, lateral: 2, flexion: 3, extension: 1, rotation: 1 },
    prefer: ['hollow-hold', 'hollow-rocks', 'v-ups', 'reverse-crunch', 'heel-taps', 'long-lever-plank', 'plank', 'side-plank'],
  },
  hockey: {
    name: 'Hockey',
    why: 'A low, bent-over stance needs back endurance; hitting and dribbling need rotation.',
    weights: { 'anti-extension': 1, 'anti-rotation': 2, lateral: 2, flexion: 1, extension: 3, rotation: 3 },
    prefer: ['superman-hold', 'swimmers', 'prone-y-raise', 'russian-twist', 'side-plank-reach', 'side-plank', 'single-leg-bridge', 'bird-dog'],
  },
  skiing: {
    name: 'Skiing',
    why: 'Stay balanced and in control over your skis: side stability for edging, and a strong trunk to absorb bumps and turns.',
    weights: { 'anti-extension': 2, 'anti-rotation': 3, lateral: 3, flexion: 1, extension: 2, rotation: 1 },
    prefer: ['side-plank', 'side-plank-leg-lift', 'knee-side-plank', 'single-leg-bridge', 'bird-dog', 'shoulder-taps', 'bear-hold', 'plank', 'dead-bug', 'glute-bridge'],
  },
  strength: {
    name: 'Strength training',
    why: 'Brace and protect your spine under load: anti-extension, back and glute strength, and side stability.',
    weights: { 'anti-extension': 3, 'anti-rotation': 2, lateral: 2, flexion: 0, extension: 3, rotation: 0 },
    prefer: ['plank', 'long-lever-plank', 'bear-hold', 'dead-bug', 'bird-dog', 'superman-hold', 'glute-bridge', 'side-plank'],
  },
};

// Combine up to two sports into one profile (weights added up).
export function sportProfile(ids) {
  const list = (ids && ids.length ? ids : ['general']).filter(id => SPORTS[id]);
  const sports = list.length ? list : ['general'];
  const weights = {};
  const prefer = new Set();
  for (const id of sports) {
    for (const [cat, w] of Object.entries(SPORTS[id].weights)) weights[cat] = (weights[cat] || 0) + w;
    SPORTS[id].prefer.forEach(x => prefer.add(x));
  }
  return { ids: sports, weights, prefer, name: sports.map(id => SPORTS[id].name).join(' + ') };
}
