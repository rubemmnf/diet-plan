// Renderização e eventos. Todo o estado do dia vive em state.js; aqui só existe
// o estado de visualização (quais cartões estão abertos).
import { MEALS, ADJUSTMENTS } from './data.js';
import { keyFor, activeVariant, findMeal, hasVariants, pickedOptions } from './model.js';
import { mealStatuses, currentMealIndex, focusMealIndex, isBeforeFirstMeal } from './schedule.js';
import { doneCount } from './state.js';

const el = (id) => document.getElementById(id);

const expanded = new Set();
let scrolledOnce = false;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c]);
}

function formatDate(now) {
  return now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function showBanner(message) {
  const node = el('banner');
  node.textContent = message;
  node.hidden = !message;
}

// --------------------------------------------------------------- fragmentos

function summaryHtml(meal, variant, state) {
  const lines = [];

  if (variant.label) lines.push(`<p class="sum-note">${escapeHtml(variant.label)}</p>`);
  if (variant.note) lines.push(`<p class="sum-note">${escapeHtml(variant.note)}</p>`);

  variant.categories.forEach((category) => {
    const picked = pickedOptions(category, state.picks[keyFor(meal.id, variant.id, category.id)]);
    if (picked.length === 0) return;
    const value = picked
      .map((option) => `${escapeHtml(option.name)} <span class="sum-qty">${escapeHtml(option.qty)}</span>`)
      .join(' + ');
    lines.push(
      `<p class="sum-line"><span class="sum-label">${escapeHtml(category.label)}</span>` +
      `<span class="sum-value">${value}</span></p>`,
    );
  });

  (variant.fixed || []).forEach((item) => {
    lines.push(`<p class="sum-fixed">${escapeHtml(item)}</p>`);
  });

  return lines.join('');
}

function optionHtml(meal, variant, category, option, isPicked) {
  const mark = isPicked ? (category.pick > 1 ? '☑' : '●') : (category.pick > 1 ? '☐' : '○');
  return (
    `<button class="opt" type="button" aria-pressed="${isPicked}"` +
    ` data-action="pick" data-meal="${meal.id}" data-variant="${variant.id}"` +
    ` data-category="${category.id}" data-option="${option.id}">` +
    `<span class="opt-mark">${mark}</span>` +
    `<span class="opt-text"><span class="opt-name">${escapeHtml(option.name)}</span>` +
    `<span class="opt-qty">${escapeHtml(option.qty)}</span></span>` +
    '</button>'
  );
}

function categoryHtml(meal, variant, category, state) {
  const pickedIds = state.picks[keyFor(meal.id, variant.id, category.id)] || [];
  const hint = category.pick > 1 ? ` <span class="sum-qty">(escolha ${category.pick})</span>` : '';
  const options = category.options
    .map((option) => optionHtml(meal, variant, category, option, pickedIds.includes(option.id)))
    .join('');
  const rerollBtn = category.options.length > 1
    ? `<button class="mini-btn" type="button" title="Sortear de novo" data-action="reroll-category"` +
      ` data-meal="${meal.id}" data-variant="${variant.id}" data-category="${category.id}">🎲</button>`
    : '';

  return (
    `<div class="cat"><div class="cat-head">` +
    `<span class="cat-label">${escapeHtml(category.label)}${hint}</span>${rerollBtn}</div>` +
    `<div class="opts">${options}</div></div>`
  );
}

function detailHtml(meal, variant, state) {
  const tabs = hasVariants(meal)
    ? '<div class="variant-tabs">' + meal.variants.map((v) =>
        `<button class="variant-tab" type="button" aria-pressed="${v.id === variant.id}"` +
        ` data-action="variant" data-meal="${meal.id}" data-variant="${v.id}">` +
        `${escapeHtml(v.label || 'Padrão')}</button>`).join('') + '</div>'
    : '';

  // Os itens fixos já aparecem no resumo, que fica sempre visível; repeti-los aqui duplicaria a informação.
  const cats = variant.categories.map((c) => categoryHtml(meal, variant, c, state)).join('');
  return `<div class="detail">${tabs}${cats}</div>`;
}

function mealHtml(meal, state, status, focus) {
  const variant = activeVariant(meal, state.variant);
  const isOpen = expanded.has(meal.id);
  const isDone = Boolean(state.done[meal.id]);
  const badge = focus.isFocused ? `<span class="meal-badge">${focus.label}</span>` : '';

  return (
    `<section class="meal" id="meal-${meal.id}" data-meal="${meal.id}"` +
    ` data-status="${status}" data-focus="${focus.isFocused}" data-open="${isOpen}" data-done="${isDone}">` +
    `<button class="meal-head" type="button" aria-expanded="${isOpen}" data-action="toggle" data-meal="${meal.id}">` +
    `<span class="meal-time">${escapeHtml(meal.time)}</span>` +
    `<span class="meal-name">${meal.emoji} ${escapeHtml(meal.name)}</span>` +
    `${badge}<span class="meal-chev">▾</span></button>` +
    `<div class="summary">${summaryHtml(meal, variant, state)}</div>` +
    (isOpen ? detailHtml(meal, variant, state) : '') +
    `<div class="meal-foot">` +
    `<button class="done-btn" type="button" aria-pressed="${isDone}" data-action="done" data-meal="${meal.id}">` +
    `${isDone ? '✓ Feito' : 'Marcar como feito'}</button>` +
    `<button class="mini-btn" type="button" title="Sortear esta refeição" data-action="reroll-meal" data-meal="${meal.id}">🎲</button>` +
    `</div></section>`
  );
}

// ------------------------------------------------------------------ render

// A refeição em foco é a do relógio, ou a próxima ainda não marcada.
// É ela que aparece na barra fixa, ganha o destaque e recebe o botão "Ir".
export function focusedMeal(state, now) {
  const index = focusMealIndex(MEALS, state, now);
  // "AGORA" só quando o foco coincide com o relógio; adiantado, é "A SEGUIR".
  const onTheClock = index === currentMealIndex(MEALS, now) && !isBeforeFirstMeal(MEALS, now);
  return { index, meal: MEALS[index], label: onTheClock ? 'AGORA' : 'A SEGUIR' };
}

export function render(state, now) {
  const statuses = mealStatuses(MEALS, now);
  const focus = focusedMeal(state, now);
  const done = doneCount(state);

  el('today').textContent = formatDate(now);
  el('nowbar-meal').textContent = `${focus.meal.time} · ${focus.meal.name}`;
  el('nowbar-tag').textContent = focus.label;
  el('nowbar-progress').textContent = `${done}/${MEALS.length}`;
  el('nowbar-fill').style.width = `${(done / MEALS.length) * 100}%`;
  el('btn-goto').dataset.target = focus.meal.id;

  // Na primeira renderização a refeição em foco já vem aberta.
  const isFirstRender = !scrolledOnce;
  if (isFirstRender) expanded.add(focus.meal.id);

  const scrollY = window.scrollY;
  el('meals').innerHTML = MEALS
    .map((meal, i) => mealHtml(meal, state, statuses[i], {
      isFocused: i === focus.index,
      label: focus.label,
    }))
    .join('');

  if (isFirstRender) {
    scrolledOnce = true;
    scrollToMeal(focus.meal.id, 'auto');
  } else {
    window.scrollTo({ top: scrollY });
  }
}

// Fecha um cartão e abre outro — usado ao marcar uma refeição como feita.
export function moveFocusTo(fromMealId, toMealId) {
  if (fromMealId && fromMealId !== toMealId) expanded.delete(fromMealId);
  expanded.add(toMealId);
}

export function scrollToMeal(mealId, behavior = 'smooth') {
  const node = document.getElementById(`meal-${mealId}`);
  if (node) node.scrollIntoView({ behavior, block: 'start' });
}

export function toggleExpanded(mealId) {
  if (expanded.has(mealId)) expanded.delete(mealId);
  else expanded.add(mealId);
}

export function openMeal(mealId) {
  expanded.add(mealId);
}

export function renderInfoPanel() {
  el('info-adjustments').innerHTML = ADJUSTMENTS
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');
}

// Cada handler recebe o dataset do botão clicado.
export function bindEvents(handlers) {
  el('meals').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const handler = handlers[button.dataset.action];
    if (handler) handler(button.dataset);
  });

  el('btn-roll-day').addEventListener('click', () => handlers['roll-day']());
  el('btn-goto').addEventListener('click', (event) => {
    const mealId = event.currentTarget.dataset.target;
    handlers.goto(findMeal(MEALS, mealId));
  });
  el('btn-info').addEventListener('click', (event) => {
    const panel = el('info-panel');
    panel.hidden = !panel.hidden;
    event.currentTarget.setAttribute('aria-expanded', String(!panel.hidden));
  });
  el('btn-notify').addEventListener('click', () => handlers.notify());
}

export function setNotifyButton(enabled) {
  const button = el('btn-notify');
  button.setAttribute('aria-pressed', String(enabled));
  button.textContent = enabled ? '🔔' : '🔕';
}
