// Small UI helpers shared by all screens.

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const view = () => document.getElementById('view');

export function setView(html, { focus = false } = {}) {
  document.body.classList.toggle('focus', focus);
  view().innerHTML = html;
  window.scrollTo(0, 0);
}

export const go = hash => { location.hash = hash; };

export const fmtDate = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

export const LEVEL_NAMES = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' };

// Countdown ring used by the workout and test screens.
// phase: 'work' (green), 'rest' (blue) or 'prep' (yellow)
export function ring(fraction, label, sub = '', phase = 'work') {
  const r = 88, c = 2 * Math.PI * r;
  return `
    <div class="ring ${phase}">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="${r}" class="ring-track"/>
        <circle cx="100" cy="100" r="${r}" class="ring-fill" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.min(1, Math.max(0, fraction)))}"/>
      </svg>
      <div class="ring-label"><span class="ring-time">${label}</span>${sub ? `<span class="ring-sub">${sub}</span>` : ''}</div>
    </div>`;
}

// ---------------------------------------------------------------------------
// Exercise picture blocks
// ---------------------------------------------------------------------------
import { figure, formExamples } from './figures.js';
import { byId, MUSCLES } from './exercises.js';

// "Do / don't" pictures with an alignment line. Empty when the exercise has none.
export function formCheckHtml(id, { mirror = false, title = 'Form check' } = {}) {
  const examples = formExamples(id, { mirror });
  if (!examples.length) return '';
  return `
    <h3>${title}</h3>
    <div class="form-grid">
      ${examples.map(x => `
        <figure class="form-card ${x.ok ? 'ok' : 'bad'}">
          ${x.svg}
          <figcaption>${x.ok ? '✓ Do' : `✗ ${esc(x.label)}`}</figcaption>
        </figure>`).join('')}
    </div>`;
}

// Figure with the working muscles highlighted, plus their names.
export function musclesHtml(id) {
  const ex = byId[id];
  if (!ex?.muscles?.length) return '';
  return `
    <h3>Muscles worked</h3>
    <div class="fig-box">${figure(id, { muscles: ex.muscles, hideCues: true })}</div>
    <div class="muscle-tags">${ex.muscles.map(m => `<span class="muscle-tag">${esc(MUSCLES[m])}</span>`).join('')}</div>`;
}
