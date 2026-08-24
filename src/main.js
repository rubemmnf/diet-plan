// Boot: carrega o estado, renderiza, liga os eventos e mantém o relógio em dia.
import { MEALS } from './data.js';
import { keyFor, findMeal, findVariant, findCategory } from './model.js';
import { rollCategory, rollMeal, rollDay } from './picker.js';
import {
  loadState, writeStored, dateKey, rolloverIfNeeded,
  setPick, togglePick, setVariant, toggleDone, setNotifications,
} from './state.js';
import * as ui from './ui.js';
import * as notify from './notify.js';

const TICK_MS = 60 * 1000;
const STORAGE_WARNING = 'As escolhas não puderam ser salvas neste navegador. O plano continua funcionando, mas será sorteado de novo ao recarregar.';

// Relógio simulado para teste: ?now=2026-08-24T13:00
const clockOverride = (() => {
  const raw = new URLSearchParams(location.search).get('now');
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
})();

const getNow = () => (clockOverride ? new Date(clockOverride) : new Date());

let state = loadState(MEALS, getNow());
let storageBroken = false;

function commit(next) {
  state = next;
  if (!writeStored(state)) {
    storageBroken = true;
  }
  refresh();
}

function refresh() {
  const now = getNow();
  ui.render(state, now);
  ui.setNotifyButton(state.settings.notifications && notify.permission() === 'granted');
  ui.showBanner(storageBroken ? STORAGE_WARNING : notify.overdueMessage(state, now));
}

// Contexto (refeição, variante, categoria) a partir do dataset de um botão.
function contextOf({ meal: mealId, variant: variantId, category: categoryId }) {
  const meal = findMeal(MEALS, mealId);
  const variant = findVariant(meal, variantId);
  const category = categoryId ? findCategory(variant, categoryId) : null;
  return { meal, variant, category, key: category ? keyFor(meal.id, variant.id, category.id) : null };
}

const handlers = {
  toggle(dataset) {
    ui.toggleExpanded(dataset.meal);
    refresh();
  },

  pick(dataset) {
    const { category, key } = contextOf(dataset);
    commit(category.pick > 1
      ? togglePick(state, key, dataset.option)
      : setPick(state, key, dataset.option));
  },

  variant(dataset) {
    const { meal, variant } = contextOf(dataset);
    let next = setVariant(state, meal.id, variant.id);
    // A variante nova pode nunca ter sido sorteada; preenche o que faltar.
    variant.categories.forEach((category) => {
      const key = keyFor(meal.id, variant.id, category.id);
      if (!Array.isArray(next.picks[key]) || next.picks[key].length === 0) {
        next = { ...next, picks: { ...next.picks, [key]: rollCategory(category) } };
      }
    });
    commit(next);
  },

  'reroll-category'(dataset) {
    const { category, key } = contextOf(dataset);
    const locked = { ...state.locked };
    delete locked[key];
    commit({ ...state, picks: { ...state.picks, [key]: rollCategory(category) }, locked });
  },

  'reroll-meal'(dataset) {
    const meal = findMeal(MEALS, dataset.meal);
    const rolled = rollMeal(meal, state, { force: true });
    const locked = { ...state.locked };
    delete locked[meal.id];
    Object.keys(rolled.picks).forEach((key) => { delete locked[key]; });
    commit({
      ...state,
      variant: { ...state.variant, [meal.id]: rolled.variantId },
      picks: { ...state.picks, ...rolled.picks },
      locked,
    });
  },

  'roll-day'() {
    if (!confirm('Sortear tudo de novo? As trocas que você fez hoje serão perdidas.')) return;
    commit(rollDay(MEALS, { ...state, locked: {} }, { force: true }));
  },

  // Ao marcar como feita, o foco anda para a próxima refeição ainda pendente,
  // mesmo que ainda não seja a hora dela. Desmarcar não move nada.
  done(dataset) {
    const next = toggleDone(state, dataset.meal);
    const wasMarked = Boolean(next.done[dataset.meal]);
    commit(next);
    if (!wasMarked) return;

    const target = ui.focusedMeal(state, getNow()).meal;
    if (target.id === dataset.meal) return;
    ui.moveFocusTo(dataset.meal, target.id);
    refresh();
    ui.scrollToMeal(target.id);
  },

  goto(meal) {
    ui.openMeal(meal.id);
    refresh();
    ui.scrollToMeal(meal.id);
  },

  async notify() {
    if (!notify.isSupported()) {
      ui.showBanner('Este navegador não suporta notificações.');
      return;
    }
    if (state.settings.notifications && notify.permission() === 'granted') {
      notify.clearScheduled();
      commit(setNotifications(state, false));
      return;
    }
    const result = await notify.requestPermission();
    if (result !== 'granted') {
      ui.showBanner('Permissão de notificação negada. Ative nas configurações do navegador.');
      return;
    }
    commit(setNotifications(state, true));
    notify.scheduleToday(getNow());
  },
};

// A cada minuto: vira o dia se preciso e atualiza qual refeição está em foco.
function tick() {
  const now = getNow();
  const rolled = rolloverIfNeeded(state, MEALS, dateKey(now));
  if (rolled !== state) {
    commit(rolled);
    if (state.settings.notifications) notify.scheduleToday(now);
    return;
  }
  refresh();
}

ui.renderInfoPanel();
ui.bindEvents(handlers);
refresh();
writeStored(state);

if (state.settings.notifications && notify.permission() === 'granted') {
  notify.scheduleToday(getNow());
}

setInterval(tick, TICK_MS);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) tick();
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => { /* offline é opcional */ });
  });
}
