// All data lives in the browser's localStorage on this device.

const KEY = 'core-strength-app-v1';

const DEFAULT_STATE = {
  version: 1,
  settings: { sound: true, vibration: true, avatar: { skin: 'light', hair: 'brown', hairStyle: 'short', shirt: 'blue' } },
  assessments: [], // { id, date, results: { plank, sideL, sideR, hollow, superman }, score, level }
  plan: null,      // { id, createdAt, level, sessionMinutes, daysPerWeek, weeks, difficulty }
  sessions: [],    // { id, date, planId, number, week, durationSec, exercises: [ids], feedback }
};

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_STATE), ...parsed, settings: { ...DEFAULT_STATE.settings, ...parsed.settings } };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export function getState() {
  return state;
}

export function update(fn) {
  fn(state);
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetAll() {
  state = structuredClone(DEFAULT_STATE);
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function exportJson() {
  return JSON.stringify(state, null, 2);
}

export function importJson(text) {
  const parsed = JSON.parse(text);
  if (!parsed || !Array.isArray(parsed.assessments) || !Array.isArray(parsed.sessions)) {
    throw new Error('This file is not a Core strength app backup.');
  }
  state = { ...structuredClone(DEFAULT_STATE), ...parsed };
  localStorage.setItem(KEY, JSON.stringify(state));
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
