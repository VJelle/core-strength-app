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
