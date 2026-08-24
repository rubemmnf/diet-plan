// Sorteio das opções do dia. Funções puras: o gerador aleatório entra por parâmetro,
// então os testes conseguem fixar o resultado.
import { keyFor, activeVariant } from './model.js';

// Escolhe `n` itens distintos. Nunca devolve mais do que a lista tem.
export function pickN(items, n, rng = Math.random) {
  const pool = [...items];
  const wanted = Math.min(n, pool.length);
  const out = [];
  for (let i = 0; i < wanted; i += 1) {
    const index = Math.floor(rng() * pool.length);
    out.push(pool.splice(index, 1)[0]);
  }
  return out;
}

export function rollCategory(category, rng = Math.random) {
  const ids = category.options.map((option) => option.id);
  return pickN(ids, category.pick || 1, rng);
}

export function rollVariant(meal, rng = Math.random) {
  return pickN(meal.variants.map((variant) => variant.id), 1, rng)[0];
}

// Sorteia uma refeição inteira. Categorias travadas pelo usuário são preservadas,
// a menos que `force` seja verdadeiro (botão de re-sortear explícito).
export function rollMeal(meal, state, { rng = Math.random, force = false } = {}) {
  const locked = state.locked || {};
  const previousPicks = state.picks || {};
  const currentVariantId = activeVariant(meal, state.variant).id;
  const variantLocked = Boolean(locked[meal.id]);
  const variantId = !force && variantLocked ? currentVariantId : rollVariant(meal, rng);
  const variant = meal.variants.find((v) => v.id === variantId);

  const picks = {};
  variant.categories.forEach((category) => {
    const key = keyFor(meal.id, variant.id, category.id);
    const previous = previousPicks[key];
    const keepPrevious = !force && locked[key] && Array.isArray(previous) && previous.length > 0;
    picks[key] = keepPrevious ? [...previous] : rollCategory(category, rng);
  });

  return { variantId, picks };
}

// Sorteia o dia inteiro e devolve um estado novo.
export function rollDay(meals, state, { rng = Math.random, force = false } = {}) {
  const variant = { ...state.variant };
  const picks = { ...state.picks };

  meals.forEach((meal) => {
    const rolled = rollMeal(meal, { ...state, variant, picks }, { rng, force });
    variant[meal.id] = rolled.variantId;
    Object.assign(picks, rolled.picks);
  });

  return { ...state, variant, picks };
}
