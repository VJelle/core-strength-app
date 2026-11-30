// Guided workout player: warm-up, rounds of work/rest intervals with countdown cues.
import { getState, update, uid } from './store.js';
import { buildSession, planProgress, latestAssessment, adjustDifficulty, stats, fmtClock, fmtMinutes, exName, sameDay } from './logic.js';
import { byId } from './exercises.js';
import { setView, view, go, esc, ring } from './ui.js';
import { animatedFigure } from './figures.js';
import { unlockAudio, countdownCue, startCue, restCue, doneCue, keepAwake } from './cues.js';

export function renderWorkout() {
  const state = getState();
  const plan = state.plan;
  const prog = planProgress(state);
  const session = buildSession(plan, latestAssessment(state), prog.nextNumber);
  const steps = session.timeline;

  let i = 0;            // current step
  let remaining = 0;    // ms left in the current step
  let stepEnd = 0;      // timestamp when the current step ends (while running)
  let paused = false;
  let timer = null;
  let lastWhole = null;
  let startedAt = null;

  const stop = () => { clearInterval(timer); timer = null; };

  // ---------- Overview before starting ----------
  function overview() {
    const trainedToday = state.sessions.some(s => sameDay(new Date(s.date), new Date()));
    setView(`
      <header class="topbar"><button class="icon-btn" data-go="#/" aria-label="Back">←</button><h1>Week ${session.week} · Session ${session.number}</h1><span></span></header>
      ${trainedToday ? `<p class="callout">You already trained today. Rest days help your core recover, but go ahead if you feel fresh.</p>` : ''}
      <section class="card">
        <div class="meta-row"><span>≈ ${fmtMinutes(session.totalSec)}</span><span>${session.rounds} round${session.rounds > 1 ? 's' : ''}</span><span>Rest ${session.rest}s</span></div>
        <h3>Warm-up</h3>
        <ul class="ex-list">${session.warmup.map(id => `<li><a href="#/exercise/${id}">${esc(exName(id))}</a><span>40s</span></li>`).join('')}</ul>
        <h3>Circuit × ${session.rounds}</h3>
        <ul class="ex-list">${session.exercises.map(e => `<li><a href="#/exercise/${e.id}">${esc(exName(e.id))}</a><span>${e.workR ? `L ${e.work}s · R ${e.workR}s` : `${e.work}s`}</span></li>`).join('')}</ul>
      </section>
      <p class="safety">Effort is good, pain is not. Stop if anything hurts.</p>
      <button class="btn primary big" data-act="go">Start workout</button>
    `, { focus: true });
  }

  // ---------- Player ----------
  function enterStep(idx) {
    i = idx;
    remaining = steps[i].dur * 1000;
    stepEnd = performance.now() + remaining;
    lastWhole = null;
    const s = steps[i];
    if (s.kind === 'work') startCue();
    else if (i > 0) restCue();
    draw();
  }

  function tick() {
    if (paused) return;
    remaining = stepEnd - performance.now();
    const whole = Math.ceil(remaining / 1000);
    if (whole !== lastWhole) {
      lastWhole = whole;
      if (whole <= 3 && whole > 0) countdownCue();
      if (remaining <= 0) {
        if (i + 1 >= steps.length) { finish(); return; }
        enterStep(i + 1);
        return;
      }
      draw();
    }
  }

  function draw() {
    const s = steps[i];
    const ex = s.exId ? byId[s.exId] : null;
    const next = s.next ? byId[s.next] : null;
    const left = Math.max(0, Math.ceil(remaining / 1000));
    const doneSec = steps.slice(0, i).reduce((t, x) => t + x.dur, 0) + (s.dur - left);
    const phase = s.kind === 'work' ? (s.warmup ? 'Warm-up' : 'Work') : s.kind === 'prep' ? 'Get ready' : s.label;
    const phaseClass = s.kind === 'work' ? 'work' : s.kind === 'prep' ? 'prep' : 'rest';
    const shown = ex || next;

    setView(`
      <header class="topbar">
        <button class="icon-btn" data-act="quit" aria-label="Stop workout">✕</button>
        <h1>${s.round ? `Round ${s.round} of ${session.rounds}` : 'Warm-up'}</h1>
        <span class="muted small">${fmtClock(session.totalSec - doneSec)} left</span>
      </header>
      <div class="progress"><div style="width:${(doneSec / session.totalSec) * 100}%"></div></div>
      <p class="phase ${phaseClass}">${esc(phase)}</p>
      <h2 class="center ex-title">${ex ? esc(ex.name) : next ? `Next: ${esc(next.name)}` : ''}${s.side ? ` <span class="side">${s.side}</span>` : ''}</h2>
      ${shown ? `<div class="fig-small">${animatedFigure(shown.id, { mirror: s.side === 'Right' })}</div>` : ''}
      ${ring(remaining / (s.dur * 1000), left, paused ? 'paused' : '', phaseClass)}
      ${shown?.cues ? `<ul class="cues">${shown.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
      <div class="controls">
        <button class="btn round" data-act="prev" aria-label="Previous">⏮</button>
        <button class="btn round primary play" data-act="pause" aria-label="${paused ? 'Resume' : 'Pause'}">${paused ? '▶' : '❚❚'}</button>
        <button class="btn round" data-act="skip" aria-label="Skip">⏭</button>
      </div>
    `, { focus: true });
  }

  function togglePause() {
    paused = !paused;
    if (!paused) stepEnd = performance.now() + remaining;
    draw();
  }

  // ---------- Finish ----------
  function finish() {
    stop();
    keepAwake(false);
    doneCue();
    const durationSec = Math.round((Date.now() - startedAt) / 1000);
    setView(`
      <header class="topbar"><span></span><h1>Workout done</h1><span></span></header>
      <section class="card hero center">
        <p class="level-name">Well done!</p>
        <p class="muted">Week ${session.week} · Session ${session.number} of ${prog.total} · ${fmtClock(durationSec)}</p>
      </section>
      <h2 class="center">How did that feel?</h2>
      <div class="feedback">
        <button class="btn big" data-fb="easy">Too easy</button>
        <button class="btn big primary" data-fb="right">Just right</button>
        <button class="btn big" data-fb="hard">Too hard</button>
      </div>
      <p class="muted center small">Your answer adjusts how hard the next sessions are.</p>
    `, { focus: true });
    finishedSec = durationSec;
  }

  let finishedSec = null;
  function saveSession(fb) {
    if (finishedSec === null) return;
    const durationSec = finishedSec;
    finishedSec = null; // save once
    update(s => {
      s.sessions.push({
        id: uid(), date: new Date().toISOString(), planId: plan.id, number: session.number, week: session.week,
        durationSec, exercises: session.exercises.map(x => x.id), feedback: fb,
      });
      s.plan.difficulty = adjustDifficulty(s.plan.difficulty, fb);
    });
    saved();
  }

  function saved() {
    const st = stats(getState());
    const p = planProgress(getState());
    setView(`
      <header class="topbar"><span></span><h1>Saved</h1><span></span></header>
      <section class="card hero center">
        <p class="big-number">${st.thisWeek} / ${st.target}</p>
        <p class="muted">sessions this week</p>
        ${st.streak > 0 ? `<p>🔥 ${st.streak} week streak</p>` : ''}
      </section>
      ${p.finished ? `<p class="callout">You finished your plan! Do a new test to see your progress and build the next plan.</p>
        <button class="btn primary big" data-go="#/test">Take the test</button>` : ''}
      <button class="btn big ${p.finished ? '' : 'primary'}" data-go="#/">Back to today</button>
    `, { focus: true });
  }

  function onClick(e) {
    const el = e.target.closest('[data-act],[data-go],[data-fb]');
    if (!el) return;
    if (el.dataset.go) { go(el.dataset.go); return; }
    if (el.dataset.fb) { saveSession(el.dataset.fb); return; }
    switch (el.dataset.act) {
      case 'go':
        unlockAudio();
        keepAwake(true);
        startedAt = Date.now();
        enterStep(0);
        timer = setInterval(tick, 100);
        break;
      case 'pause': togglePause(); break;
      case 'skip': if (i + 1 < steps.length) enterStep(i + 1); else finish(); break;
      case 'prev': enterStep(Math.max(0, i - 1)); break;
      case 'quit':
        if (!paused) togglePause();
        if (confirm('Stop this workout? It will not be saved.')) go('#/');
        break;
    }
  }

  // Re-acquire the wake lock when coming back to the app mid-workout.
  const onVisible = () => { if (document.visibilityState === 'visible' && timer) keepAwake(true); };

  view().addEventListener('click', onClick);
  document.addEventListener('visibilitychange', onVisible);
  overview();

  return () => {
    stop();
    keepAwake(false);
    view().removeEventListener('click', onClick);
    document.removeEventListener('visibilitychange', onVisible);
  };
}
