// Sound, vibration and screen wake lock during workouts and tests.
import { getState } from './store.js';

let ctx = null;

// Browsers only allow audio after a tap, so call this from a click handler.
export function unlockAudio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
}

export function beep(freq = 880, ms = 120, volume = 0.25) {
  if (!getState().settings.sound || !ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = freq;
  osc.type = 'sine';
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + ms / 1000);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + ms / 1000);
}

export function vibrate(pattern) {
  if (getState().settings.vibration && navigator.vibrate) navigator.vibrate(pattern);
}

export const countdownCue = () => { beep(660, 100); vibrate(40); };
export const startCue = () => { beep(1046, 300, 0.3); vibrate([120, 60, 120]); };
export const restCue = () => { beep(523, 300); vibrate(200); };
export const doneCue = () => {
  [784, 988, 1175].forEach((f, i) => setTimeout(() => beep(f, 220, 0.3), i * 180));
  vibrate([150, 80, 150, 80, 300]);
};

let wakeLock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch { /* not supported or denied: ignore */ }
}
