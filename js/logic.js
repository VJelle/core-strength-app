// Training logic: fitness test scoring, the retest rule, plan generation and progress stats.
import { EXERCISES, byId } from './exercises.js';
import { sportProfile } from './sports.js';

// ---------------------------------------------------------------------------
// Fitness test
// ---------------------------------------------------------------------------

// A retest is required when the athlete has not trained (or tested) for this many days.
export const BREAK_DAYS = 30;

// thresholds: seconds needed for score 2, 3, 4 and 5 (below the first = score 1)
// setup: how to get into position; watch: attention points while holding; stop: when to tap Stop.
// fig: which exercise illustration to show (mirror flips it for the other side).
export const TESTS = [
  {
    key: 'plank', name: 'Forearm plank', fig: 'plank', thresholds: [20, 45, 75, 120],
    setup: [
      'Forearms on the floor, elbows right under your shoulders',
      'Legs straight, feet hip-width apart, up on your toes',
      'Body in one straight line from heels to head',
    ],
    watch: [
      'Squeeze your glutes and thighs',
      'Pull your belly button in gently',
      'Look at the floor, keep your neck long',
      'Keep breathing calmly — do not hold your breath',
    ],
    stop: 'Your hips sag or rise, or you can no longer keep a straight line.',
  },
  {
    key: 'sideL', name: 'Side plank — left side', group: 'side', fig: 'side-plank', thresholds: [15, 30, 50, 75],
    setup: [
      'Lie on your left side, left elbow right under your shoulder',
      'Legs straight and stacked on top of each other',
      'Lift your hips so your body forms a straight line',
    ],
    watch: [
      'Push your hips up and slightly forward',
      'Do not roll forwards or backwards',
      'Top arm to the ceiling or hand on your hip',
      'Keep breathing calmly',
    ],
    stop: 'Your hips drop towards the floor.',
  },
  {
    key: 'sideR', name: 'Side plank — right side', group: 'side', fig: 'side-plank', mirror: true, thresholds: [15, 30, 50, 75],
    setup: [
      'Lie on your right side, right elbow right under your shoulder',
      'Legs straight and stacked on top of each other',
      'Lift your hips so your body forms a straight line',
    ],
    watch: [
      'Push your hips up and slightly forward',
      'Do not roll forwards or backwards',
      'Top arm to the ceiling or hand on your hip',
      'Keep breathing calmly',
    ],
    stop: 'Your hips drop towards the floor.',
  },
  {
    key: 'hollow', name: 'Hollow hold', fig: 'hollow-hold', thresholds: [10, 20, 35, 60],
    setup: [
      'Lie on your back, arms stretched overhead (or by your sides)',
      'Press your lower back firmly into the floor',
      'Lift shoulders and straight legs a little off the floor',
    ],
    watch: [
      'Your lower back stays pressed down the whole time',
      'Body makes a shallow banana shape',
      'Chin slightly tucked',
      'Legs higher = easier, lower = harder',
    ],
    stop: 'Your lower back lifts off the floor.',
  },
  {
    key: 'superman', name: 'Superman hold', fig: 'superman-hold', thresholds: [20, 40, 70, 100],
    setup: [
      'Lie face down, arms stretched out in front of you',
      'Lift arms, chest and legs a few centimetres off the floor',
    ],
    watch: [
      'Look at the floor, keep your neck long',
      'Squeeze your glutes',
      'Lift only a little — no big arch in your lower back',
    ],
    stop: 'Your arms or legs touch the floor.',
  },
];

function scoreFor(seconds, thresholds) {
  let s = 1;
  for (const t of thresholds) if (seconds >= t) s++;
  return s; // 1..5
}

export function evaluateTest(results) {
  const sideAvg = (results.sideL + results.sideR) / 2;
  const parts = {
    plank: scoreFor(results.plank, TESTS[0].thresholds),
    side: scoreFor(sideAvg, TESTS[1].thresholds),
    hollow: scoreFor(results.hollow, TESTS[3].thresholds),
    superman: scoreFor(results.superman, TESTS[4].thresholds),
  };
  const score = Math.round(((parts.plank + parts.side + parts.hollow + parts.superman) / 4) * 10) / 10;
  const level = score < 2.2 ? 1 : score < 3.6 ? 2 : 3;

  let imbalance = null;
  const max = Math.max(results.sideL, results.sideR);
  if (max >= 10 && Math.abs(results.sideL - results.sideR) / max > 0.25) {
    imbalance = results.sideL < results.sideR ? 'left' : 'right';
  }
  return { parts, score, level, imbalance };
}

// Is a fitness test required before the athlete can continue?
export function testRequirement(state, now = new Date()) {
  if (state.assessments.length === 0) return { required: true, reason: 'first' };
  const last = lastActivityDate(state);
  const days = Math.floor((now - last) / 86400000);
  if (days > BREAK_DAYS) return { required: true, reason: 'break', days };
  return { required: false };
}

export function lastActivityDate(state) {
  const dates = [...state.sessions, ...state.assessments].map(x => new Date(x.date).getTime());
  return new Date(Math.max(...dates));
}

export const latestAssessment = state => state.assessments[state.assessments.length - 1] || null;

// ---------------------------------------------------------------------------
// Plan & sessions
// ---------------------------------------------------------------------------

const BASE = {
  1: { work: 30, rest: 30, roundRest: 60 },
  2: { work: 40, rest: 25, roundRest: 45 },
  3: { work: 45, rest: 20, roundRest: 40 },
};
const PREP = 10, SWITCH = 5, WARMUP_WORK = 40, WARMUP_REST = 15;
const round5 = n => Math.max(5, Math.round(n / 5) * 5);

export function planProgress(state) {
  const plan = state.plan;
  if (!plan) return null;
  const done = state.sessions.filter(s => s.planId === plan.id).length;
  const total = plan.weeks * plan.daysPerWeek;
  return {
    done, total,
    finished: done >= total,
    nextNumber: Math.min(done + 1, total),
    week: Math.min(plan.weeks, Math.floor(done / plan.daysPerWeek) + 1),
  };
}

// Build session number `number` (1-based) of the plan, calibrated on the latest test.
export function buildSession(plan, assessment, number) {
  const week = Math.floor((number - 1) / plan.daysPerWeek) + 1;
  const p = plan.weeks > 1 ? (week - 1) / (plan.weeks - 1) : 0; // 0 → 1 over the plan
  const L = plan.level;
  const base = BASE[L];
  const d = plan.difficulty || 1;

  // Which core functions to train: more slots for what the athlete's sport needs most.
  const profile = sportProfile(plan.sports);
  const slots = plan.sessionMinutes <= 10 ? 4 : plan.sessionMinutes >= 30 ? 6 : 5;
  const cats = allocateSlots(profile.weights, slots, number);

  // In the second half of the plan, one exercise per session moves up a level.
  const stepUpIdx = p >= 0.5 && L < 3 ? number % cats.length : -1;

  // Candidate lists per function, best first:
  // sport-specific at the athlete's level → sport-specific one level lower → any at the athlete's level → any.
  const candidates = (cat, maxLevel) => {
    const pool = EXERCISES.filter(e => e.category === cat && e.level >= 1 && e.level <= maxLevel);
    const top = Math.max(...pool.map(e => e.level));
    const pref = lvl => pool.filter(e => profile.prefer.has(e.id) && e.level === lvl);
    return [pref(top), pref(top - 1), pool.filter(e => e.level === top), pool].filter(list => list.length);
  };
  const byWeight = Object.keys(profile.weights).filter(c => profile.weights[c] > 0)
    .sort((a, b) => profile.weights[b] - profile.weights[a]);

  const used = new Set();
  const exercises = cats.map((cat, i) => {
    const maxLevel = i === stepUpIdx ? L + 1 : L;
    // Rotate through each list per session for variety, and never repeat an exercise in one session.
    // If this function has run out of exercises, use the next most important function instead.
    let ex = null;
    for (const c of [cat, ...byWeight.filter(c => c !== cat)]) {
      for (const list of candidates(c, maxLevel)) {
        const start = (number + i) % list.length;
        ex = [...list.slice(start), ...list.slice(0, start)].find(e => !used.has(e.id));
        if (ex) break;
      }
      if (ex) break;
    }
    used.add(ex.id);
    return { id: ex.id, ...workTimes(ex, assessment, base.work + 10 * p, p, d) };
  });

  const rest = Math.max(10, round5(base.rest - 10 * p));
  const roundRest = base.roundRest;
  const warmup = ['cat-cow', 'pelvic-tilt'];
  const warmupTime = PREP + warmup.length * WARMUP_WORK + SWITCH + WARMUP_REST;
  const roundTime = exercises.reduce((t, e) => t + (e.workR ? e.work + SWITCH + e.workR : e.work), 0)
    + rest * (exercises.length - 1);
  const rounds = Math.max(1, Math.round((plan.sessionMinutes * 60 - warmupTime + roundRest) / (roundTime + roundRest)));

  const session = { number, week, exercises, warmup, rest, roundRest, rounds };
  session.timeline = buildTimeline(session);
  session.totalSec = session.timeline.reduce((t, s) => t + s.dur, 0);
  return session;
}

const CATEGORY_ORDER = ['anti-extension', 'anti-rotation', 'lateral', 'rotation', 'flexion', 'extension'];

// Share the session's exercise slots between core functions by weight (highest-averages method).
// Equal weights take turns from session to session, so lower-priority functions still come by.
// A function with a high weight can get two slots; the second ones go at the end of the circuit.
export function allocateSlots(weights, slots, number = 1) {
  const cats = CATEGORY_ORDER.filter(c => (weights[c] || 0) > 0);
  const seats = Object.fromEntries(cats.map(c => [c, 0]));
  for (let s = 0; s < slots; s++) {
    let best = null;
    cats.forEach((c, i) => {
      const q = weights[c] / (seats[c] + 1);
      const tie = (i - number + cats.length * 100) % cats.length; // rotates per session
      if (!best || q > best.q || (q === best.q && tie < best.tie)) best = { c, q, tie };
    });
    seats[best.c]++;
  }
  const first = CATEGORY_ORDER.filter(c => seats[c] >= 1);
  const second = CATEGORY_ORDER.filter(c => seats[c] >= 2);
  const third = CATEGORY_ORDER.filter(c => seats[c] >= 3);
  return [...first, ...second, ...third];
}

function workTimes(ex, assessment, baseWork, p, d) {
  if (ex.testRef && assessment) {
    // Hold exercises: a share of the athlete's own test time, rising over the plan.
    // testScale: easier variations (kneeling) are held longer, harder ones shorter.
    const factor = (0.5 + 0.2 * p) * d * (ex.testScale || 1);
    const hold = sec => Math.min(90, Math.max(10, round5(sec * factor)));
    if (ex.testRef === 'side') {
      return { work: hold(assessment.results.sideL), workR: hold(assessment.results.sideR) };
    }
    return { work: hold(assessment.results[ex.testRef]) };
  }
  const w = round5(baseWork * d);
  return ex.sides ? { work: w, workR: w } : { work: w };
}

function buildTimeline(s) {
  const t = [];
  t.push({ kind: 'prep', dur: PREP, label: 'Get ready', next: s.warmup[0] });
  s.warmup.forEach((id, i) => {
    if (i > 0) t.push({ kind: 'switch', dur: SWITCH, label: 'Next', next: id });
    t.push({ kind: 'work', dur: WARMUP_WORK, exId: id, warmup: true });
  });
  t.push({ kind: 'rest', dur: WARMUP_REST, label: 'Warm-up done', next: s.exercises[0].id });

  for (let r = 1; r <= s.rounds; r++) {
    s.exercises.forEach((e, i) => {
      if (e.workR) {
        t.push({ kind: 'work', dur: e.work, exId: e.id, side: 'Left', round: r });
        t.push({ kind: 'switch', dur: SWITCH, label: 'Switch sides', next: e.id });
        t.push({ kind: 'work', dur: e.workR, exId: e.id, side: 'Right', round: r });
      } else {
        t.push({ kind: 'work', dur: e.work, exId: e.id, round: r });
      }
      const lastInRound = i === s.exercises.length - 1;
      if (!lastInRound) t.push({ kind: 'rest', dur: s.rest, label: 'Rest', next: s.exercises[i + 1].id, round: r });
      else if (r < s.rounds) t.push({ kind: 'rest', dur: s.roundRest, label: `Round ${r} done`, next: s.exercises[0].id, round: r });
    });
  }
  return t;
}

// Feedback after a session nudges how hard the next sessions are.
export function adjustDifficulty(current = 1, feedback) {
  if (feedback === 'easy') return Math.min(1.3, +(current * 1.05).toFixed(3));
  if (feedback === 'hard') return Math.max(0.75, +(current * 0.93).toFixed(3));
  return current;
}

// ---------------------------------------------------------------------------
// Progress stats
// ---------------------------------------------------------------------------

export function weekStart(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
  return d;
}
const key = d => weekStart(d).toISOString().slice(0, 10);

export function stats(state, now = new Date()) {
  const target = state.plan?.daysPerWeek || 1;
  const perWeek = {};
  for (const s of state.sessions) perWeek[key(s.date)] = (perWeek[key(s.date)] || 0) + 1;

  // Week streak: consecutive weeks that reached the target. The current week only counts once reached.
  let streak = 0;
  const cursor = weekStart(now);
  if ((perWeek[key(cursor)] || 0) >= target) streak++;
  cursor.setDate(cursor.getDate() - 7);
  while ((perWeek[key(cursor)] || 0) >= target) {
    streak++;
    cursor.setDate(cursor.getDate() - 7);
  }

  const monday = weekStart(now);
  const thisWeekDays = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(day.getDate() + i);
    const trained = state.sessions.some(s => sameDay(new Date(s.date), day));
    return { day, trained, today: sameDay(day, now) };
  });

  return {
    streak,
    target,
    thisWeek: perWeek[key(now)] || 0,
    thisWeekDays,
    totalSessions: state.sessions.length,
    totalMinutes: Math.round(state.sessions.reduce((t, s) => t + (s.durationSec || 0), 0) / 60),
  };
}

export const sameDay = (a, b) => a.toDateString() === b.toDateString();

export function fmtClock(sec) {
  sec = Math.max(0, Math.round(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

export const fmtMinutes = sec => `${Math.round(sec / 60)} min`;

export const exName = id => byId[id]?.name || id;
