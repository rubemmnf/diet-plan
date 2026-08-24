// Estado do dia: escolhas sorteadas, travas manuais e refeições feitas.
// Redutores puros + uma casca fina de localStorage que nunca lança erro.
import { rollDay } from './picker.js';

export const STORAGE_KEY = 'diet-plan:v1';
export const STATE_VERSION = 1;

// YYYY-MM-DD no fuso local (Date.toISOString usaria UTC e viraria o dia cedo demais).
export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function defaultState(today = dateKey()) {
  return {
    version: STATE_VERSION,
    date: today,
    variant: {},
    picks: {},
    locked: {},
    done: {},
    settings: { notifications: false },
  };
}

const asObject = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});

// Aceita qualquer lixo vindo do storage e devolve um estado utilizável.
export function normalizeState(raw, today = dateKey()) {
  const base = defaultState(today);
  if (!raw || typeof raw !== 'object') return base;
  const settings = asObject(raw.settings);
  return {
    version: STATE_VERSION,
    date: typeof raw.date === 'string' ? raw.date : today,
    variant: asObject(raw.variant),
    picks: asObject(raw.picks),
    locked: asObject(raw.locked),
    done: asObject(raw.done),
    settings: { notifications: settings.notifications === true },
  };
}

// Dia novo: re-sorteia tudo, zera o que foi feito e as travas, mantém as configurações.
export function rolloverIfNeeded(state, meals, today = dateKey(), { rng = Math.random } = {}) {
  const hasPicks = Object.keys(state.picks || {}).length > 0;
  if (state.date === today && hasPicks) return state;
  const fresh = { ...defaultState(today), settings: { ...state.settings } };
  return rollDay(meals, fresh, { rng, force: true });
}

// Escolha única: substitui e trava a categoria.
export function setPick(state, key, optionId) {
  return {
    ...state,
    picks: { ...state.picks, [key]: [optionId] },
    locked: { ...state.locked, [key]: true },
  };
}

// Múltipla escolha: alterna o item, sem nunca deixar a categoria vazia.
export function togglePick(state, key, optionId) {
  const current = Array.isArray(state.picks[key]) ? state.picks[key] : [];
  const next = current.includes(optionId)
    ? current.filter((id) => id !== optionId)
    : [...current, optionId];
  if (next.length === 0) return state;
  return {
    ...state,
    picks: { ...state.picks, [key]: next },
    locked: { ...state.locked, [key]: true },
  };
}

export function setVariant(state, mealId, variantId) {
  return {
    ...state,
    variant: { ...state.variant, [mealId]: variantId },
    locked: { ...state.locked, [mealId]: true },
  };
}

export function toggleDone(state, mealId) {
  const done = { ...state.done };
  if (done[mealId]) delete done[mealId];
  else done[mealId] = true;
  return { ...state, done };
}

export function doneCount(state) {
  return Object.values(state.done || {}).filter(Boolean).length;
}

export function setNotifications(state, enabled) {
  return { ...state, settings: { ...state.settings, notifications: Boolean(enabled) } };
}

// --- storage (única parte impura; erros viram valor de retorno, nunca exceção) ---

export function readStored() {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeStored(state) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadState(meals, now = new Date()) {
  const today = dateKey(now);
  return rolloverIfNeeded(normalizeState(readStored(), today), meals, today);
}
