import { getState, update, uid, resetAll, exportJson, importJson } from './store.js';
import {
  testRequirement, latestAssessment, planProgress, buildSession, stats, TESTS,
  fmtClock, fmtMinutes, exName, BREAK_DAYS,
} from './logic.js';
import { EXERCISES, CATEGORIES, LEVELS, byId } from './exercises.js';
import { setView, view, go, esc, fmtDate, LEVEL_NAMES, formCheckHtml, musclesHtml } from './ui.js';
import { figure, animatedFigure, setAvatar, AVATAR_OPTIONS } from './figures.js';
import { SPORTS, sportProfile } from './sports.js';
import { renderTest } from './test.js';
import { renderWorkout } from './workout.js';

let cleanup = null;

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

const routes = {
  '': home,
  test: renderTest,
  plan: planBuilder,
  workout: () => guarded(renderWorkout),
  library,
  exercise: exerciseDetail,
  progress,
  settings,
};

function router() {
  if (cleanup) { cleanup(); cleanup = null; }
  setAvatar(getState().settings.avatar);
  const [name, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const route = routes[name] || home;
  cleanup = route(arg) || null;
  document.querySelectorAll('.tabbar a').forEach(a => {
    const tab = a.getAttribute('href').replace(/^#\/?/, '');
    a.classList.toggle('active', tab === (name === 'exercise' ? 'library' : name || ''));
  });
}

// The retest rule: no workouts or plans until a required test is done.
function guarded(render) {
  const state = getState();
  if (testRequirement(state).required) { go('#/test'); return null; }
  if (!state.plan || planProgress(state).finished) { go('#/plan'); return null; }
  return render();
}

// ---------------------------------------------------------------------------
// Today
// ---------------------------------------------------------------------------

function home() {
  const state = getState();
  const req = testRequirement(state);
  const last = latestAssessment(state);
  const st = stats(state);
  let main;

  if (req.required && req.reason === 'first') {
    main = `
      <section class="card hero">
        <h2>Let's see where you stand</h2>
        <p>Start with a short core test: ${TESTS.length} holds, about 10 minutes. Your plan is built on the results.</p>
        <button class="btn primary big" data-go="#/test">Start the core test</button>
      </section>`;
  } else if (req.required) {
    main = `
      <section class="card hero alert">
        <h2>Welcome back!</h2>
        <p>Your last training was <strong>${req.days} days ago</strong>. After more than ${BREAK_DAYS} days off, do a test first so your plan matches your current strength.</p>
        <button class="btn primary big" data-go="#/test">Take the test</button>
      </section>`;
  } else if (!state.plan) {
    main = `
      <section class="card hero">
        <h2>Create your plan</h2>
        <p>Your test level: <strong>${LEVEL_NAMES[last.level]}</strong>. Choose how long and how often you want to train.</p>
        <button class="btn primary big" data-go="#/plan">Create my plan</button>
      </section>`;
  } else {
    const prog = planProgress(state);
    if (prog.finished) {
      main = `
        <section class="card hero">
          <h2>Plan complete</h2>
          <p>You finished all ${prog.total} sessions. Retest to see how much stronger you are, then build your next plan.</p>
          <button class="btn primary big" data-go="#/test">Take the test</button>
        </section>`;
    } else {
      const s = buildSession(state.plan, last, prog.nextNumber);
      main = `
        <section class="card hero">
          <p class="muted small">Week ${s.week} of ${state.plan.weeks} · Session ${s.number} of ${prog.total} · ${esc(sportProfile(state.plan.sports).name)}</p>
          <h2>Today's workout</h2>
          <div class="meta-row"><span>≈ ${fmtMinutes(s.totalSec)}</span><span>${s.exercises.length} exercises</span><span>${s.rounds} round${s.rounds > 1 ? 's' : ''}</span></div>
          <ul class="ex-list compact">${s.exercises.map(e => `<li>${esc(exName(e.id))}<span>${e.workR ? `L ${e.work}s · R ${e.workR}s` : `${e.work}s`}</span></li>`).join('')}</ul>
          <button class="btn primary big" data-go="#/workout">Start workout</button>
          <div class="progress slim"><div style="width:${(prog.done / prog.total) * 100}%"></div></div>
        </section>`;
    }
  }

  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  setView(`
    <header class="topbar"><span></span><h1>Core</h1><span></span></header>
    ${main}
    ${state.sessions.length ? `
    <section class="card">
      <div class="week-head"><h3>This week</h3><span class="muted">${st.thisWeek} of ${st.target} sessions</span></div>
      <div class="week-dots">${st.thisWeekDays.map((d, i) => `<div class="day ${d.trained ? 'on' : ''} ${d.today ? 'today' : ''}"><span>${days[i]}</span></div>`).join('')}</div>
      ${st.streak ? `<p class="streak">🔥 ${st.streak} week streak</p>` : ''}
    </section>` : ''}
    ${last ? `
    <section class="card">
      <div class="week-head"><h3>Last test</h3><span class="muted">${fmtDate(last.date)}</span></div>
      <p><strong>${LEVEL_NAMES[last.level]}</strong> · score ${last.score} / 5 · plank ${fmtClock(last.results.plank)}</p>
      <a href="#/test" class="link">Retest now</a>
    </section>` : ''}
  `);
}

// ---------------------------------------------------------------------------
// Plan builder
// ---------------------------------------------------------------------------

function planBuilder() {
  const state = getState();
  if (testRequirement(state).required) { go('#/test'); return; }
  const last = latestAssessment(state);
  const choice = {
    level: last.level,
    sessionMinutes: state.plan?.sessionMinutes || 15,
    daysPerWeek: state.plan?.daysPerWeek || 3,
    weeks: state.plan?.weeks || 6,
    sports: [...(state.plan?.sports || ['general'])],
  };
  const MAX_SPORTS = 2;
  const current = state.plan && !planProgress(state).finished ? state.plan : null;
  // Only the sport changed? Then update the current plan and keep its progress.
  const onlySportChanged = () => current
    && ['level', 'sessionMinutes', 'daysPerWeek', 'weeks'].every(k => current[k] === choice[k]);

  function toggleSport(id) {
    if (id === 'general') { choice.sports = ['general']; return; }
    let list = choice.sports.filter(s => s !== 'general');
    if (list.includes(id)) list = list.filter(s => s !== id);
    else list = [...list, id].slice(-MAX_SPORTS); // keep the latest two
    choice.sports = list.length ? list : ['general'];
  }

  const chips = (key, options, label) => `
    <div class="chips" role="group" aria-label="${label}">
      ${options.map(([v, text]) => `<button class="chip ${choice[key] === v ? 'on' : ''}" data-key="${key}" data-val="${v}">${text}</button>`).join('')}
    </div>`;

  function draw() {
    const preview = buildSession({ ...choice, difficulty: 1 }, last, 1);
    const previewLast = buildSession({ ...choice, difficulty: 1 }, last, choice.weeks * choice.daysPerWeek);
    setView(`
      <header class="topbar"><button class="icon-btn" data-go="#/" aria-label="Back">←</button><h1>Your plan</h1><span></span></header>
      <section class="card">
        <h3>Your sport</h3>
        <p class="muted small">What do you train your core for? Choose up to ${MAX_SPORTS}.</p>
        <div class="sport-grid" role="group" aria-label="Sport">
          ${Object.entries(SPORTS).map(([id, sp]) => `<button class="sport-option ${choice.sports.includes(id) ? 'on' : ''}" data-sport="${id}" aria-pressed="${choice.sports.includes(id)}"><span class="check" aria-hidden="true"></span>${sp.name}</button>`).join('')}
        </div>
        ${choice.sports.map(id => `<p class="sport-why"><strong>${SPORTS[id].name}:</strong> ${SPORTS[id].why}</p>`).join('')}
      </section>
      <section class="card">
        <h3>Session length</h3>
        ${chips('sessionMinutes', [[10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min']], 'Session length')}
        <h3>Sessions per week</h3>
        ${chips('daysPerWeek', [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], 'Sessions per week')}
        <h3>Plan length</h3>
        ${chips('weeks', [[4, '4 weeks'], [6, '6 weeks'], [8, '8 weeks']], 'Plan length')}
        <h3>Level</h3>
        ${chips('level', [[1, 'Beginner'], [2, 'Intermediate'], [3, 'Advanced']], 'Level')}
        <p class="muted small">Your test says <strong>${LEVEL_NAMES[last.level]}</strong> (score ${last.score}).</p>
      </section>
      <section class="card">
        <h3>What to expect</h3>
        <p>${choice.weeks * choice.daysPerWeek} sessions. Week 1: ${preview.exercises.length} exercises × ${preview.rounds} rounds, ≈ ${fmtMinutes(preview.totalSec)}.</p>
        <p class="muted small">Your first session for ${esc(sportProfile(choice.sports).name)}:</p>
        <ul class="ex-list compact thumbs">${preview.exercises.map(e => `<li><span class="mini-fig">${figure(e.id)}</span><a href="#/exercise/${e.id}">${esc(exName(e.id))}</a></li>`).join('')}</ul>
        <p>Work intervals grow, rests shrink, and from halfway you get harder variations. In the last week you'll do, for example, <strong>${esc(exName(previewLast.exercises[0].id))}</strong> for ${previewLast.exercises[0].work}s.</p>
        <p class="muted small">After each session you rate it, and the next sessions adapt.</p>
      </section>
      ${onlySportChanged()
        ? `<p class="muted small center">Only your sport changes, so you keep your progress in the current plan.</p>
           <button class="btn primary big" data-act="create">Update my plan</button>`
        : `${current ? `<p class="callout">This replaces your current plan. Your history and tests are kept.</p>` : ''}
           <button class="btn primary big" data-act="create">Start this plan</button>`}
    `);
  }

  function onClick(e) {
    const sport = e.target.closest('[data-sport]');
    if (sport) { toggleSport(sport.dataset.sport); draw(); return; }
    const chip = e.target.closest('[data-key]');
    if (chip) { choice[chip.dataset.key] = Number(chip.dataset.val); draw(); return; }
    const el = e.target.closest('[data-act="create"]');
    if (el) {
      if (onlySportChanged()) update(s => { s.plan.sports = [...choice.sports]; });
      else update(s => { s.plan = { id: uid(), createdAt: new Date().toISOString(), ...choice, difficulty: 1 }; });
      go('#/');
    }
  }

  view().addEventListener('click', onClick);
  draw();
  return () => view().removeEventListener('click', onClick);
}

// ---------------------------------------------------------------------------
// Exercise library
// ---------------------------------------------------------------------------

let libraryFilter = 'all';

function library() {
  function draw() {
    const list = EXERCISES.filter(e => libraryFilter === 'all' || e.category === libraryFilter)
      .sort((a, b) => a.level - b.level);
    setView(`
      <header class="topbar"><span></span><h1>Exercises</h1><span></span></header>
      <div class="chips scroll">
        ${[['all', 'All'], ...Object.entries(CATEGORIES)].map(([k, v]) => `<button class="chip ${libraryFilter === k ? 'on' : ''}" data-filter="${k}">${v}</button>`).join('')}
      </div>
      <ul class="lib-list">
        ${list.map(e => `
          <li><a href="#/exercise/${e.id}">
            <span class="lib-thumb">${figure(e.id)}</span>
            <span class="lib-name">${esc(e.name)}</span>
            <span class="badge l${e.level}">${LEVELS[e.level]}</span>
            <span class="muted small">${CATEGORIES[e.category]}${e.sides ? ' · each side' : ''}</span>
          </a></li>`).join('')}
      </ul>
    `);
  }
  const onClick = e => {
    const f = e.target.closest('[data-filter]');
    if (f) { libraryFilter = f.dataset.filter; draw(); }
  };
  view().addEventListener('click', onClick);
  draw();
  return () => view().removeEventListener('click', onClick);
}

function exerciseDetail(id) {
  const e = byId[id];
  if (!e) { go('#/library'); return; }
  setView(`
    <header class="topbar"><button class="icon-btn" data-act="back" aria-label="Back">←</button><h1>${esc(e.name)}</h1><span></span></header>
    <section class="card">
      <p><span class="badge l${e.level}">${LEVELS[e.level]}</span> <span class="muted">${CATEGORIES[e.category]}${e.sides ? ' · each side' : ''}</span></p>
      <div class="fig-box">${animatedFigure(e.id)}</div>
      <p>${esc(e.description)}</p>
      <h3>Pay attention</h3>
      <ul class="bullets">${e.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul>
      ${formCheckHtml(e.id)}
      ${e.easier ? `<h3>Easier</h3><p>${esc(e.easier)}</p>` : ''}
      ${e.harder ? `<h3>Harder</h3><p>${esc(e.harder)}</p>` : ''}
    </section>
    <section class="card">${musclesHtml(e.id)}</section>
  `);
  const onClick = ev => { if (ev.target.closest('[data-act="back"]')) history.back(); };
  view().addEventListener('click', onClick);
  return () => view().removeEventListener('click', onClick);
}

// ---------------------------------------------------------------------------
// Progress
// ---------------------------------------------------------------------------

function progress() {
  const state = getState();
  const st = stats(state);
  const prog = planProgress(state);
  const tests = [...state.assessments].reverse();
  const fbLabel = { easy: 'Too easy', right: 'Just right', hard: 'Too hard' };

  const testRows = tests.map((a, i) => {
    const prev = tests[i + 1];
    const cell = k => {
      const d = prev ? a.results[k] - prev.results[k] : 0;
      return `<td class="num">${a.results[k]}s${d ? `<span class="delta ${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : ''}${d}</span>` : ''}</td>`;
    };
    return `<tr><td>${fmtDate(a.date)}<br><span class="muted small">${LEVEL_NAMES[a.level]} · ${a.score}</span></td>${['plank', 'sideL', 'sideR', 'hollow', 'superman'].map(cell).join('')}</tr>`;
  }).join('');

  setView(`
    <header class="topbar"><span></span><h1>Progress</h1><span></span></header>
    <div class="tiles">
      <div class="tile"><span class="big-number">${st.streak}</span><span class="muted small">week streak</span></div>
      <div class="tile"><span class="big-number">${st.totalSessions}</span><span class="muted small">sessions</span></div>
      <div class="tile"><span class="big-number">${st.totalMinutes}</span><span class="muted small">minutes</span></div>
    </div>
    ${prog ? `
    <section class="card">
      <div class="week-head"><h3>Current plan</h3><span class="muted">${prog.done} / ${prog.total}</span></div>
      <div class="progress"><div style="width:${(prog.done / prog.total) * 100}%"></div></div>
      <p class="muted small">${esc(sportProfile(state.plan.sports).name)} · ${LEVEL_NAMES[state.plan.level]} · ${state.plan.sessionMinutes} min · ${state.plan.daysPerWeek}× per week · ${state.plan.weeks} weeks · intensity ${Math.round((state.plan.difficulty || 1) * 100)}%</p>
    </section>` : ''}
    <section class="card">
      <h3>Test results</h3>
      ${tests.length ? `
      <div class="table-wrap"><table class="results tests">
        <thead><tr><th>Date</th><th>Plank</th><th>Side L</th><th>Side R</th><th>Hollow</th><th>Super&shy;man</th></tr></thead>
        <tbody>${testRows}</tbody>
      </table></div>` : `<p class="muted">No tests yet.</p>`}
    </section>
    <section class="card">
      <h3>Sessions</h3>
      ${state.sessions.length ? `<ul class="history">${[...state.sessions].reverse().slice(0, 30).map(s => `
        <li><span>${fmtDate(s.date)}</span><span class="muted small">Week ${s.week} · #${s.number} · ${fmtClock(s.durationSec)}</span><span class="fb ${s.feedback}">${fbLabel[s.feedback] || ''}</span></li>`).join('')}</ul>`
        : `<p class="muted">No sessions yet.</p>`}
    </section>
  `);
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

function settings() {
  const draw = () => {
    const s = getState().settings;
    setView(`
      <header class="topbar"><span></span><h1>Settings</h1><span></span></header>
      <section class="card">
        <label class="toggle"><span>Sound cues</span><input type="checkbox" data-setting="sound" ${s.sound ? 'checked' : ''}></label>
        <label class="toggle"><span>Vibration</span><input type="checkbox" data-setting="vibration" ${s.vibration ? 'checked' : ''}></label>
      </section>
      <section class="card">
        <h3>Your athlete</h3>
        <p class="muted small">How the athlete in the exercise pictures looks.</p>
        <div class="fig-box">${animatedFigure('bird-dog')}</div>
        ${swatchRow('skin', 'Skin tone', s.avatar)}
        ${swatchRow('hair', 'Hair colour', s.avatar)}
        <div class="avatar-row"><span class="avatar-label">Hair style</span>
          <div class="chips">${Object.entries(AVATAR_OPTIONS.hairStyle).map(([k, v]) => `<button class="chip ${s.avatar.hairStyle === k ? 'on' : ''}" data-avatar="hairStyle" data-val="${k}">${v}</button>`).join('')}</div>
        </div>
        ${swatchRow('shirt', 'Shirt colour', s.avatar)}
      </section>
      <section class="card">
        <h3>Training</h3>
        <button class="btn" data-go="#/test">Retake the core test</button>
        <button class="btn" data-go="#/plan">Change or restart plan</button>
      </section>
      <section class="card">
        <h3>Your data</h3>
        <p class="muted small">Everything is stored only on this device. Make a backup to move it to another phone.</p>
        <button class="btn" data-act="export">Download backup</button>
        <label class="btn file-btn">Restore backup<input type="file" accept="application/json,.json" data-act="import" hidden></label>
        <button class="btn danger" data-act="reset">Delete all data</button>
      </section>
      <p class="safety">This app gives general exercise guidance, not medical advice. Stop if you feel pain and consult a professional if you have an injury or back problems.</p>
    `);
  };

  const onClick = e => {
    const choice = e.target.closest('[data-avatar]');
    if (choice) {
      update(s => { s.settings.avatar = { ...s.settings.avatar, [choice.dataset.avatar]: choice.dataset.val }; });
      setAvatar(getState().settings.avatar);
      draw();
      return;
    }
    const el = e.target.closest('[data-act],[data-go]');
    if (!el) return;
    if (el.dataset.go) { go(el.dataset.go); return; }
    if (el.dataset.act === 'export') {
      const url = URL.createObjectURL(new Blob([exportJson()], { type: 'application/json' }));
      const a = Object.assign(document.createElement('a'), { href: url, download: `core-backup-${new Date().toISOString().slice(0, 10)}.json` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    if (el.dataset.act === 'reset' && confirm('Delete all tests, sessions and your plan from this device? This cannot be undone.')) {
      resetAll();
      go('#/');
    }
  };
  const onChange = async e => {
    const el = e.target;
    if (el.dataset.setting) update(s => { s.settings[el.dataset.setting] = el.checked; });
    if (el.dataset.act === 'import' && el.files[0]) {
      try {
        importJson(await el.files[0].text());
        alert('Backup restored.');
        go('#/');
      } catch (err) {
        alert(err.message);
      }
    }
  };
  view().addEventListener('click', onClick);
  view().addEventListener('change', onChange);
  draw();
  return () => { view().removeEventListener('click', onClick); view().removeEventListener('change', onChange); };
}

function swatchRow(key, label, current) {
  return `
    <div class="avatar-row"><span class="avatar-label">${label}</span>
      <div class="swatches" role="group" aria-label="${label}">
        ${Object.entries(AVATAR_OPTIONS[key]).map(([k, color]) => `
          <button class="swatch ${current[key] === k ? 'on' : ''}" data-avatar="${key}" data-val="${k}"
            style="--c:${color}" aria-label="${label}: ${k}" aria-pressed="${current[key] === k}"></button>`).join('')}
      </div>
    </div>`;
}

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

// Navigation buttons (data-go) on every screen.
view().addEventListener('click', e => {
  const el = e.target.closest('[data-go]');
  if (el) go(el.dataset.go);
});

window.addEventListener('hashchange', router);
router();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
