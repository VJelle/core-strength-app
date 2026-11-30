// Exercise library. All exercises are bodyweight and time-based.
//
// category: which core function the exercise trains
//   anti-extension  - resist the lower back arching (planks, dead bugs)
//   anti-rotation   - resist twisting (bird dog, shoulder taps)
//   lateral         - resist bending sideways (side planks)
//   flexion         - curl the trunk (hollow, reverse crunch)
//   extension       - back of the body (supermans, bridges)
//   rotation        - controlled twisting (racket sports, golf, throwing)
//   warmup          - mobility used at the start of every session
// level: 1 beginner, 2 intermediate, 3 advanced (0 = warm-up)
// sides: true when the exercise is done once per side (left, then right)
// testRef: hold exercises scale their time from this fitness-test result

export const CATEGORIES = {
  'anti-extension': 'Anti-extension',
  'anti-rotation': 'Anti-rotation',
  lateral: 'Lateral (side)',
  flexion: 'Flexion',
  extension: 'Back & glutes',
  rotation: 'Rotation',
  warmup: 'Warm-up',
};

export const LEVELS = { 0: 'Warm-up', 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' };

export const EXERCISES = [
  // ---------- Warm-up ----------
  {
    id: 'cat-cow', name: 'Cat-cow', category: 'warmup', level: 0,
    description: 'On hands and knees, slowly round your back up towards the ceiling, then let it sag while you lift your chest.',
    cues: ['Move with your breath', 'Hands under shoulders, knees under hips', 'Slow and smooth'],
  },
  {
    id: 'pelvic-tilt', name: 'Pelvic tilts', category: 'warmup', level: 0,
    description: 'Lie on your back with knees bent. Press your lower back into the floor by tilting your pelvis, then release.',
    cues: ['Small, controlled movement', 'Breathe out as you press down', 'Keep your glutes relaxed'],
  },

  // ---------- Level 1 ----------
  {
    id: 'dead-bug', name: 'Dead bug', category: 'anti-extension', level: 1,
    description: 'Lie on your back, arms to the ceiling, knees bent at 90°. Lower the opposite arm and leg towards the floor and return. Alternate sides.',
    cues: ['Lower back stays glued to the floor', 'Breathe out as you extend', 'Go only as low as you can control'],
    easier: 'Move only the legs and keep the arms still.',
    harder: 'Straighten the legs fully, or hold a light weight.',
  },
  {
    id: 'knee-plank', name: 'Kneeling plank', category: 'anti-extension', level: 1, testRef: 'plank', testScale: 1.5,
    description: 'Forearm plank with your knees on the floor. Make a straight line from knees to head.',
    cues: ['Squeeze your glutes', 'Pull your belly button in gently', 'Elbows under shoulders'],
    easier: 'Do it with hands on a bench or table.',
    harder: 'Lift the knees into a full plank.',
  },
  {
    id: 'bird-dog', name: 'Bird dog', category: 'anti-rotation', level: 1,
    description: 'On hands and knees, extend the opposite arm and leg until they are level with your body. Pause, return and switch sides.',
    cues: ['Hips stay level — imagine a glass of water on your back', 'Reach long, not high', 'Pause 2 seconds at the top'],
    easier: 'Move only the leg or only the arm.',
    harder: 'Touch elbow to knee under your body between reps.',
  },
  {
    id: 'knee-side-plank', name: 'Kneeling side plank', category: 'lateral', level: 1, sides: true, testRef: 'side', testScale: 1.5,
    description: 'Lie on your side on one forearm with knees bent. Lift your hips so you form a line from knees to head.',
    cues: ['Elbow under shoulder', 'Push the hips forward, not back', 'Top arm to the ceiling, or hand on hip'],
    easier: 'Shorter holds with short breaks.',
    harder: 'Straighten the legs into a full side plank.',
  },
  {
    id: 'glute-bridge', name: 'Glute bridge', category: 'extension', level: 1,
    description: 'Lie on your back with knees bent and feet flat. Push through your heels to lift your hips, pause, and lower.',
    cues: ['Squeeze your glutes at the top', 'Ribs down — do not arch your back', 'Feet hip-width apart'],
    easier: 'Smaller range of motion.',
    harder: 'Single-leg glute bridge.',
  },
  {
    id: 'superman-hold', name: 'Superman hold', category: 'extension', level: 1, testRef: 'superman',
    description: 'Lie face down, arms overhead. Lift your arms, chest and legs slightly off the floor and hold.',
    cues: ['Look at the floor to keep your neck long', 'Lift only a few centimetres', 'Squeeze your glutes'],
    easier: 'Lift only the arms, or only the legs.',
    harder: 'Swimmers: flutter the arms and legs while holding.',
  },
  {
    id: 'heel-taps', name: 'Heel taps', category: 'flexion', level: 1,
    description: 'Lie on your back, knees bent at 90° in the air. Slowly lower one heel to tap the floor, return, and switch.',
    cues: ['Lower back stays flat', 'Keep the knee angle fixed', 'Slow tempo'],
    easier: 'Start with feet on the floor and slide one heel out.',
    harder: 'Tap both heels at the same time.',
  },

  // ---------- Level 2 ----------
  {
    id: 'plank', name: 'Forearm plank', category: 'anti-extension', level: 2, testRef: 'plank',
    description: 'Forearms on the floor, body in a straight line from heels to head.',
    cues: ['Squeeze glutes and thighs', 'Push the floor away with your forearms', 'Do not let your hips sag'],
    easier: 'Kneeling plank.',
    harder: 'Long-lever plank: elbows further in front of your shoulders.',
  },
  {
    id: 'side-plank', name: 'Side plank', category: 'lateral', level: 2, sides: true, testRef: 'side',
    description: 'On one forearm with legs straight and stacked, lift your hips into a straight line.',
    cues: ['Elbow under shoulder', 'Hips high and forward', 'Breathe steadily'],
    easier: 'Kneeling side plank, or stagger the feet.',
    harder: 'Lift the top leg.',
  },
  {
    id: 'bear-hold', name: 'Bear hold', category: 'anti-extension', level: 2,
    description: 'On hands and knees, lift your knees 2–3 cm off the floor and hold, with your back flat.',
    cues: ['Knees just off the floor', 'Back flat like a table', 'Push the floor away'],
    easier: 'Hold for shorter bouts.',
    harder: 'Bear shoulder taps.',
  },
  {
    id: 'hollow-hold', name: 'Hollow hold', category: 'flexion', level: 2, testRef: 'hollow',
    description: 'Lie on your back, press your lower back down, then lift your shoulders and legs off the floor and hold.',
    cues: ['Lower back pressed to the floor at all times', 'Arms by your ears or by your sides', 'Raise the legs higher if your back lifts'],
    easier: 'Bend the knees (tuck hollow).',
    harder: 'Hollow rocks.',
  },
  {
    id: 'shoulder-taps', name: 'Plank shoulder taps', category: 'anti-rotation', level: 2,
    description: 'In a high plank on your hands, tap one shoulder with the opposite hand, alternating sides.',
    cues: ['Hips do not rock side to side', 'Feet wider makes it easier', 'Slow and controlled'],
    easier: 'Do it from your knees.',
    harder: 'Feet together, slower taps.',
  },
  {
    id: 'single-leg-bridge', name: 'Single-leg glute bridge', category: 'extension', level: 2, sides: true,
    description: 'Glute bridge with one leg extended in the air. Push through the planted heel.',
    cues: ['Hips stay level', 'Squeeze the glute of the working leg', 'Pause at the top'],
    easier: 'Regular glute bridge.',
    harder: 'Put the foot on a step or bench.',
  },
  {
    id: 'reverse-crunch', name: 'Reverse crunch', category: 'flexion', level: 2,
    description: 'Lie on your back, knees bent. Curl your hips off the floor by pulling your knees towards your chest, then lower slowly.',
    cues: ['Lift with your abs, not momentum', 'Lower in 3 seconds', 'Arms flat for support'],
    easier: 'Smaller range of motion.',
    harder: 'Straighter legs.',
  },
  {
    id: 'swimmers', name: 'Swimmers', category: 'extension', level: 2,
    description: 'Lie face down in a superman position and flutter opposite arms and legs up and down.',
    cues: ['Keep your chest slightly lifted', 'Small, quick movements', 'Neck long'],
    easier: 'Superman hold.',
    harder: 'Hold a 1–2 kg weight in each hand.',
  },

  // ---------- Level 3 ----------
  {
    id: 'long-lever-plank', name: 'Long-lever plank', category: 'anti-extension', level: 3, testRef: 'plank', testScale: 0.6,
    description: 'A forearm plank with your elbows placed further forward, in front of your shoulders.',
    cues: ['Tuck your pelvis', 'Glutes and thighs on', 'Shorter holds with perfect form'],
    easier: 'Normal forearm plank.',
    harder: 'Body saw: rock forwards and back.',
  },
  {
    id: 'side-plank-leg-lift', name: 'Side plank with leg lift', category: 'lateral', level: 3, sides: true, testRef: 'side', testScale: 0.7,
    description: 'Hold a side plank and slowly raise and lower the top leg.',
    cues: ['Hips stay high', 'Leg goes up in line with the body', 'Control on the way down'],
    easier: 'Side plank without the leg lift.',
    harder: 'Add a small reach under the body with the top arm.',
  },
  {
    id: 'hollow-rocks', name: 'Hollow rocks', category: 'flexion', level: 3,
    description: 'Hold a hollow position and rock back and forth like a rocking chair.',
    cues: ['Keep the shape rigid', 'Rock from the upper back to the hips', 'Arms by your ears'],
    easier: 'Hollow hold.',
    harder: 'Faster, with arms fully overhead.',
  },
  {
    id: 'bear-shoulder-taps', name: 'Bear shoulder taps', category: 'anti-rotation', level: 3,
    description: 'From a bear hold (knees just off the floor), tap one shoulder with the opposite hand, alternating.',
    cues: ['Hips stay still', 'Knees stay low', 'Breathe out with every tap'],
    easier: 'Bear hold without taps.',
    harder: 'Tap the opposite knee.',
  },
  {
    id: 'v-ups', name: 'V-ups', category: 'flexion', level: 3,
    description: 'From lying flat, lift your arms and legs at the same time to meet above your hips, then lower slowly.',
    cues: ['Lower with control', 'Lead with the chest', 'Bend the knees if your back arches'],
    easier: 'Tuck-ups with bent knees.',
    harder: 'Hold a light weight.',
  },
  {
    id: 'plank-up-downs', name: 'Plank up-downs', category: 'anti-rotation', level: 3,
    description: 'Move from a forearm plank to a high plank one arm at a time, then back down. Switch the leading arm.',
    cues: ['Hips do not sway', 'Feet wide for stability', 'Smooth rhythm'],
    easier: 'Do it from your knees.',
    harder: 'Feet together.',
  },
  {
    id: 'prone-y-raise', name: 'Prone Y-raise hold', category: 'extension', level: 3, testRef: 'superman', testScale: 0.8,
    description: 'Lie face down with arms in a Y shape. Lift chest, arms and legs and hold, thumbs pointing up.',
    cues: ['Shoulder blades back and down', 'Glutes squeezed', 'Look at the floor'],
    easier: 'Superman hold.',
    harder: 'Pulse the arms up and down at the top.',
  },
  // ---------- Rotation ----------
  {
    id: 'knee-windshield-wipers', name: 'Windshield wipers (bent knees)', category: 'rotation', level: 1,
    description: 'Lie on your back, arms out to the sides, knees bent at 90° in the air. Slowly lower both knees to one side, bring them back to the middle and go to the other side.',
    cues: ['Both shoulders stay on the floor', 'Knees stay together', 'Only go as far as you can control'],
    easier: 'Keep your feet on the floor and let the knees drop side to side.',
    harder: 'Straight legs (windshield wipers).',
  },
  {
    id: 'russian-twist', name: 'Russian twist', category: 'rotation', level: 2,
    description: 'Sit with knees bent and heels on the floor. Lean back about 45° with a long, straight back. Turn your chest to one side and touch the floor beside your hip, then turn to the other side.',
    cues: ['Rotate from your ribs, not just your arms', 'Back stays long — no rounding', 'Breathe out on each turn'],
    easier: 'Lean back less.',
    harder: 'Lift your feet off the floor, or hold a weight.',
  },
  {
    id: 'side-plank-reach', name: 'Side plank reach-through', category: 'rotation', level: 2, sides: true,
    description: 'From a side plank, reach your top arm under your body while turning your chest to the floor, then open back up and reach to the ceiling.',
    cues: ['Hips stay high the whole time', 'Follow your hand with your eyes', 'Slow and controlled'],
    easier: 'Do it from a kneeling side plank.',
    harder: 'Hold a light weight in the top hand.',
  },
  {
    id: 'windshield-wipers', name: 'Windshield wipers', category: 'rotation', level: 3,
    description: 'Lie on your back, arms out to the sides, legs straight up to the ceiling. Lower both legs to one side with control, bring them back up and go to the other side.',
    cues: ['Shoulders glued to the floor', 'Legs stay together and straight', 'Lower slowly, 3 seconds each way'],
    easier: 'Bend your knees (bent-knee windshield wipers).',
    harder: 'Lower the legs all the way to just above the floor.',
  },
];

// Muscles each exercise works most (shown highlighted on the figure).
export const MUSCLES = {
  abs: 'Front abs (rectus abdominis)',
  deep: 'Deep core (transverse abdominis)',
  obliques: 'Obliques (sides)',
  lowerBack: 'Lower back',
  glutes: 'Glutes',
  hipFlexors: 'Hip flexors',
  shoulders: 'Shoulders',
};

const MUSCLES_BY_ID = {
  'cat-cow': ['lowerBack', 'abs'],
  'pelvic-tilt': ['deep', 'abs'],
  'dead-bug': ['abs', 'deep'],
  'knee-plank': ['abs', 'deep'],
  plank: ['abs', 'deep', 'shoulders'],
  'long-lever-plank': ['abs', 'deep', 'shoulders'],
  'bear-hold': ['abs', 'deep', 'shoulders'],
  'bird-dog': ['lowerBack', 'glutes', 'deep'],
  'shoulder-taps': ['obliques', 'abs', 'shoulders'],
  'bear-shoulder-taps': ['obliques', 'deep', 'shoulders'],
  'plank-up-downs': ['abs', 'obliques', 'shoulders'],
  'knee-side-plank': ['obliques', 'glutes'],
  'side-plank': ['obliques', 'glutes'],
  'side-plank-leg-lift': ['obliques', 'glutes'],
  'side-plank-reach': ['obliques', 'abs', 'shoulders'],
  'heel-taps': ['abs', 'deep'],
  'hollow-hold': ['abs', 'deep', 'hipFlexors'],
  'hollow-rocks': ['abs', 'hipFlexors'],
  'reverse-crunch': ['abs', 'hipFlexors'],
  'v-ups': ['abs', 'hipFlexors'],
  'glute-bridge': ['glutes', 'lowerBack'],
  'single-leg-bridge': ['glutes', 'lowerBack', 'obliques'],
  'superman-hold': ['lowerBack', 'glutes'],
  swimmers: ['lowerBack', 'glutes', 'shoulders'],
  'prone-y-raise': ['lowerBack', 'shoulders'],
  'knee-windshield-wipers': ['obliques', 'abs'],
  'windshield-wipers': ['obliques', 'abs'],
  'russian-twist': ['obliques', 'abs'],
};
EXERCISES.forEach(e => { e.muscles = MUSCLES_BY_ID[e.id] || []; });

export const byId = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
