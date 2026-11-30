// Fitness test: five max holds, timed with a stopwatch. The results set the athlete's level
// and calibrate the hold times in every plan.
import { getState, update, uid } from './store.js';
import { TESTS, evaluateTest, testRequirement, planProgress, fmtClock } from './logic.js';
import { setView, view, go, esc, ring, LEVEL_NAMES } from './ui.js';
import { animatedFigure } from './figures.js';
import { formCheckHtml } from './ui.js';
import { unlockAudio, countdownCue, startCue, doneCue, keepAwake } from './cues.js';

const REST_BETWEEN = 60;
const COUNTDOWN = 5;

export function renderTest() {
  const results = {};
  let index = 0;
  let timer = null;
  let assessment = null;

  const stop = () => { clearInterval(timer); timer = null; };
  const test = () => TESTS[index];
  const stepLabel = () => `Test ${index + 1} of ${TESTS.length}`;

  function intro() {
    const req = testRequirement(getState());
    const why = req.reason === 'break'
      ? `<p class="callout">Welcome back! Your last training was <strong>${req.days} days ago</strong>. Do this test first, so your plan matches your current strength.</p>`
      : req.reason === 'first'
        ? `<p class="callout">Before we build your plan, let's see where you stand.</p>`
        : '';
    setView(`
      <header class="topbar"><button class="icon-btn" data-act="quit" aria-label="Close">✕</button><h1>Core test</h1><span></span></header>
      ${why}
      <section class="card">
        <h2>How it works</h2>
        <p>You do ${TESTS.length} holds and keep each one as long as you can <strong>with good form</strong>. Tap <em>Stop</em> as soon as your form breaks.</p>
        <ol class="test-list">${TESTS.map(t => `<li>${esc(t.name)}</li>`).join('')}</ol>
        <p class="muted">Takes about 10 minutes. You get ${REST_BETWEEN} seconds of rest between holds. Warm up briefly first (a few cat-cows and bridges).</p>
      </section>
      <p class="safety">Stop right away if you feel pain (not effort). If you have back problems, check with a physio or doctor first.</p>
      <button class="btn primary big" data-act="begin">Start the test</button>
    `, { focus: true });
  }

  function ready() {
    const t = test();
    setView(`
      <header class="topbar"><button class="icon-btn" data-act="quit" aria-label="Close">✕</button><h1>${stepLabel()}</h1><span></span></header>
      <section class="card">
        <h2>${esc(t.name)}</h2>
        <div class="fig-box">${animatedFigure(t.fig, { mirror: t.mirror })}</div>
        <h3>Position</h3>
        <ul class="bullets">${t.setup.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <h3>Pay attention</h3>
        <ul class="bullets">${t.watch.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
        <h3>Stop when</h3>
        <ul class="bullets stop"><li>${esc(t.stop)}</li></ul>
        ${formCheckHtml(t.fig, { mirror: t.mirror })}
      </section>
      <p class="muted center">Get into position. After you tap Start, you have ${COUNTDOWN} seconds before the clock runs.</p>
      <button class="btn primary big" data-act="start">Start</button>
    `, { focus: true });
  }

  function countdown() {
    let left = COUNTDOWN;
    const draw = () => setView(`
      <header class="topbar"><span></span><h1>${stepLabel()}</h1><span></span></header>
      <p class="phase prep">Get into position</p>
      <h2 class="center">${esc(test().name)}</h2>
      <div class="fig-small">${animatedFigure(test().fig, { mirror: test().mirror })}</div>
      ${ring(left / COUNTDOWN, left, "", "prep")}
    `, { focus: true });
    draw();
    countdownCue();
    timer = setInterval(() => {
      left--;
      if (left <= 0) { stop(); running(); return; }
      draw();
      countdownCue();
    }, 1000);
  }

  function running() {
    const started = performance.now();
    startCue();
    setView(`
      <header class="topbar"><span></span><h1>${stepLabel()}</h1><span></span></header>
      <p class="phase work">Hold!</p>
      <h2 class="center">${esc(test().name)}</h2>
      <div class="fig-small">${animatedFigure(test().fig, { mirror: test().mirror })}</div>
      <div class="stopwatch" id="sw">0:00</div>
      <p class="muted center"><strong>Stop when:</strong> ${esc(test().stop)}</p>
      <button class="btn danger huge" data-act="stopwatch">Stop</button>
    `, { focus: true });
    const sw = document.getElementById('sw');
    let lastSec = 0;
    timer = setInterval(() => {
      const sec = Math.floor((performance.now() - started) / 1000);
      sw.textContent = fmtClock(sec);
      if (sec !== lastSec && sec % 15 === 0) countdownCue(); // gentle tick every 15 s
      lastSec = sec;
    }, 200);
    view().querySelector('[data-act="stopwatch"]').addEventListener('click', () => {
      stop();
      doneCue();
      result(Math.round((performance.now() - started) / 1000));
    }, { once: true });
  }

  function result(seconds) {
    setView(`
      <header class="topbar"><span></span><h1>${stepLabel()}</h1><span></span></header>
      <h2 class="center">${esc(test().name)}</h2>
      <div class="result-time">${fmtClock(seconds)}</div>
      <label class="field">
        <span>Correct the time if needed (seconds)</span>
        <input type="number" id="secs" min="0" max="600" inputmode="numeric" value="${seconds}">
      </label>
      <div class="row">
        <button class="btn" data-act="redo">Redo</button>
        <button class="btn primary" data-act="save">${index < TESTS.length - 1 ? 'Next' : 'See results'}</button>
      </div>
    `, { focus: true });
  }

  function rest() {
    let left = REST_BETWEEN;
    const next = test();
    const draw = () => setView(`
      <header class="topbar"><span></span><h1>Rest</h1><span></span></header>
      <p class="phase rest">Rest</p>
      ${ring(left / REST_BETWEEN, fmtClock(left), "", "rest")}
      <p class="center">Next: <strong>${esc(next.name)}</strong></p>
      <div class="fig-small">${animatedFigure(next.fig, { mirror: next.mirror })}</div>
      <button class="btn big" data-act="skiprest">I'm ready</button>
    `, { focus: true });
    draw();
    timer = setInterval(() => {
      left--;
      if (left <= 3 && left > 0) countdownCue();
      if (left <= 0) { stop(); ready(); return; }
      draw();
    }, 1000);
  }

  function summary() {
    keepAwake(false);
    const ev = evaluateTest(results);
    const state = getState();
    const prev = state.assessments[state.assessments.length - 1];
    assessment = { id: uid(), date: new Date().toISOString(), results: { ...results }, score: ev.score, level: ev.level };
    update(s => { s.assessments.push(assessment); });

    const prog = planProgress(state);
    const plan = state.plan;
    let next;
    if (!plan || prog.finished) {
      next = `<button class="btn primary big" data-go="#/plan">Build my plan</button>`;
    } else if (plan.level !== ev.level) {
      next = `
        <p class="callout">Your level is now <strong>${LEVEL_NAMES[ev.level]}</strong>, but your current plan is <strong>${LEVEL_NAMES[plan.level]}</strong>.</p>
        <button class="btn primary big" data-go="#/plan">Build a new plan</button>
        <button class="btn big" data-go="#/">Keep my current plan</button>`;
    } else {
      next = `<p class="muted center">Your plan's hold times are updated with these results.</p>
        <button class="btn primary big" data-go="#/">Continue my plan</button>`;
    }

    const row = (label, key, partScore) => {
      const delta = prev ? results[key] - prev.results[key] : null;
      const d = delta === null || delta === 0 ? '' : `<span class="delta ${delta > 0 ? 'up' : 'down'}">${delta > 0 ? '+' : ''}${delta}s</span>`;
      return `<tr><td>${label}</td><td class="num">${fmtClock(results[key])} ${d}</td><td>${dots(partScore)}</td></tr>`;
    };

    setView(`
      <header class="topbar"><span></span><h1>Your results</h1><span></span></header>
      <section class="card hero">
        <p class="muted">Your core level</p>
        <p class="level-name">${LEVEL_NAMES[ev.level]}</p>
        <p class="muted">Score ${ev.score} / 5${prev ? ` · previous ${prev.score}` : ''}</p>
      </section>
      <section class="card">
        <table class="results">
          ${row('Plank', 'plank', ev.parts.plank)}
          ${row('Side plank L', 'sideL', ev.parts.side)}
          ${row('Side plank R', 'sideR', ev.parts.side)}
          ${row('Hollow hold', 'hollow', ev.parts.hollow)}
          ${row('Superman', 'superman', ev.parts.superman)}
        </table>
        ${ev.imbalance ? `<p class="callout">Your <strong>${ev.imbalance}</strong> side is clearly weaker. Your plan times each side separately from its own result, so you build it up without overloading it. Retest regularly to see the gap close.</p>` : ''}
      </section>
      ${next}
    `, { focus: true });
  }

  const dots = n => `<span class="score-dots" aria-label="${n} of 5">${'●'.repeat(n)}<span class="off">${'●'.repeat(5 - n)}</span></span>`;

  function onClick(e) {
    const el = e.target.closest('[data-act],[data-go]');
    if (!el) return;
    if (el.dataset.go) { go(el.dataset.go); return; }
    switch (el.dataset.act) {
      case 'quit':
        if (Object.keys(results).length === 0 || confirm('Stop the test? Your results so far will not be saved.')) go('#/');
        break;
      case 'begin': unlockAudio(); keepAwake(true); ready(); break;
      case 'start': unlockAudio(); countdown(); break;
      case 'redo': ready(); break;
      case 'save': {
        const v = Math.max(0, Math.min(600, parseInt(document.getElementById('secs').value, 10) || 0));
        results[test().key] = v;
        index++;
        if (index >= TESTS.length) summary(); else rest();
        break;
      }
      case 'skiprest': stop(); ready(); break;
    }
  }

  view().addEventListener('click', onClick);
  intro();

  return () => {
    stop();
    keepAwake(false);
    view().removeEventListener('click', onClick);
  };
}
