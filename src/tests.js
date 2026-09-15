// Testes das funções puras. Roda no browser (tests.html) e no node (`node src/tests.js`).
import { MEALS } from './data.js';
import { keyFor, findMeal, findVariant, findCategory, findOption, activeVariant } from './model.js';
import { pickN, rollCategory, rollVariant, rollMeal, rollDay } from './picker.js';
import { timeToMinutes, currentMealIndex, mealStatuses, focusMealIndex } from './schedule.js';
import {
  dateKey, defaultState, normalizeState, rolloverIfNeeded,
  setPick, togglePick, doneCount, readStored, writeStored, loadState,
} from './state.js';

const results = [];

function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
  } catch (err) {
    results.push({ name, ok: false, message: err && err.message ? err.message : String(err) });
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}

function assertEqual(actual, expected, msg) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${msg || 'not equal'}: got ${a}, expected ${e}`);
}

// Gerador determinístico para testar sorteio sem aleatoriedade real.
function seededRng(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const at = (hhmm) => new Date(`2026-08-24T${hhmm}:00`);

// ---------------------------------------------------------------- model.js

test('keyFor monta chave estável', () => {
  assertEqual(keyFor('cafe', 'default', 'proteina'), 'cafe/default/proteina');
});

test('findMeal acha refeição por id e devolve undefined para id inválido', () => {
  assertEqual(findMeal(MEALS, 'almoco').time, '12:30');
  assertEqual(findMeal(MEALS, 'inexistente'), undefined);
});

test('findVariant / findCategory / findOption navegam a árvore', () => {
  const meal = findMeal(MEALS, 'cafe');
  const variant = findVariant(meal, 'default');
  const cat = findCategory(variant, 'proteina');
  assertEqual(findOption(cat, 'ovo').qty, '2 unidades médias (100g)');
});

test('activeVariant usa a variante salva e cai na primeira quando não há escolha', () => {
  const meal = findMeal(MEALS, 'lanche-tarde');
  assertEqual(activeVariant(meal, { 'lanche-tarde': 'opcao-3' }).id, 'opcao-3');
  assertEqual(activeVariant(meal, {}).id, 'principal');
  assertEqual(activeVariant(meal, { 'lanche-tarde': 'nao-existe' }).id, 'principal');
});

test('plano: horários HH:MM em ordem crescente e ids únicos', () => {
  const times = MEALS.map((meal) => meal.time);
  times.forEach((time) => assert(/^\d{2}:\d{2}$/.test(time), `horário inválido: ${time}`));
  assertEqual([...times].sort(), times, 'refeições fora de ordem');
  assertEqual(new Set(MEALS.map((meal) => meal.id)).size, MEALS.length, 'id de refeição repetido');
  MEALS.forEach((meal) => meal.variants.forEach((variant) => variant.categories.forEach((cat) => {
    const ids = cat.options.map((option) => option.id);
    assertEqual(new Set(ids).size, ids.length, `id repetido em ${meal.id}/${variant.id}/${cat.id}`);
  })));
});

// --------------------------------------------------------------- picker.js

test('pickN devolve n itens distintos', () => {
  const got = pickN(['a', 'b', 'c', 'd'], 2, seededRng(7));
  assertEqual(got.length, 2);
  assert(got[0] !== got[1], 'itens devem ser distintos');
  got.forEach((x) => assert(['a', 'b', 'c', 'd'].includes(x), 'item fora da lista'));
});

test('pickN nunca devolve mais itens do que existem', () => {
  assertEqual(pickN(['a'], 3, seededRng(1)).length, 1);
  assertEqual(pickN([], 2, seededRng(1)).length, 0);
});

test('rollCategory respeita pick=2', () => {
  const cat = { id: 'x', pick: 2, options: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] };
  assertEqual(rollCategory(cat, seededRng(3)).length, 2);
});

test('rollVariant escolhe entre as variantes existentes', () => {
  const meal = findMeal(MEALS, 'lanche-tarde');
  const id = rollVariant(meal, seededRng(5));
  assert(['principal', 'opcao-1', 'opcao-2', 'opcao-3'].includes(id), 'variante inválida');
  assertEqual(rollVariant(findMeal(MEALS, 'cafe'), seededRng(5)), 'default');
});

test('rollMeal preenche todas as categorias da variante ativa', () => {
  const meal = findMeal(MEALS, 'cafe');
  const out = rollMeal(meal, { variant: {}, picks: {}, locked: {} }, { rng: seededRng(11) });
  assertEqual(out.variantId, 'default');
  assertEqual(Object.keys(out.picks).sort(), [
    'cafe/default/bebida',
    'cafe/default/carboidrato',
    'cafe/default/fruta',
    'cafe/default/laticinio',
    'cafe/default/proteina',
  ]);
});

test('variante só com itens fixos sorteia sem categorias', () => {
  const meal = findMeal(MEALS, 'lanche-tarde');
  const state = { variant: { 'lanche-tarde': 'opcao-2' }, picks: {}, locked: { 'lanche-tarde': true } };
  const out = rollMeal(meal, state, { rng: seededRng(1) });
  assertEqual(out.variantId, 'opcao-2');
  assertEqual(out.picks, {});
});

test('rollMeal preserva categorias travadas pelo usuário', () => {
  const meal = findMeal(MEALS, 'cafe');
  const state = {
    variant: { cafe: 'default' },
    picks: { 'cafe/default/proteina': ['atum'] },
    locked: { 'cafe/default/proteina': true },
  };
  const out = rollMeal(meal, state, { rng: seededRng(2) });
  assertEqual(out.picks['cafe/default/proteina'], ['atum']);
});

test('rollMeal com force ignora o trava e re-sorteia', () => {
  const meal = findMeal(MEALS, 'almoco');
  const state = {
    variant: {},
    picks: { 'almoco/default/proteina': ['frango-grelhado'] },
    locked: { 'almoco/default/proteina': true },
  };
  const out = rollMeal(meal, state, { rng: seededRng(99), force: true });
  assert(out.picks['almoco/default/proteina'].length === 1, 'deve sortear 1 proteína');
});

test('rollDay preenche as 7 refeições', () => {
  const next = rollDay(MEALS, defaultState('2026-08-24'), { rng: seededRng(42) });
  assertEqual(Object.keys(next.variant).length, 7);
  MEALS.forEach((meal) => {
    const variant = activeVariant(meal, next.variant);
    variant.categories.forEach((cat) => {
      const picked = next.picks[keyFor(meal.id, variant.id, cat.id)];
      assert(Array.isArray(picked) && picked.length > 0, `sem escolha em ${meal.id}/${cat.id}`);
    });
  });
});

test('rollDay é determinístico para o mesmo seed', () => {
  const a = rollDay(MEALS, defaultState('2026-08-24'), { rng: seededRng(8) });
  const b = rollDay(MEALS, defaultState('2026-08-24'), { rng: seededRng(8) });
  assertEqual(a.picks, b.picks);
});

// ------------------------------------------------------------- schedule.js

test('timeToMinutes converte HH:MM', () => {
  assertEqual(timeToMinutes('07:00'), 420);
  assertEqual(timeToMinutes('12:30'), 750);
});

test('currentMealIndex acompanha o relógio', () => {
  assertEqual(currentMealIndex(MEALS, at('06:00')), 0);
  assertEqual(currentMealIndex(MEALS, at('07:30')), 1);
  assertEqual(currentMealIndex(MEALS, at('10:05')), 2);
  assertEqual(currentMealIndex(MEALS, at('12:45')), 3);
  assertEqual(currentMealIndex(MEALS, at('14:29')), 3);
  assertEqual(currentMealIndex(MEALS, at('16:30')), 4);
  assertEqual(currentMealIndex(MEALS, at('18:00')), 4);
  assertEqual(currentMealIndex(MEALS, at('23:59')), 6);
});

test('mealStatuses marca passado / agora / futuro', () => {
  assertEqual(mealStatuses(MEALS, at('12:45')), ['past', 'past', 'past', 'now', 'upcoming', 'upcoming', 'upcoming']);
});

test('antes da primeira refeição nada está marcado como agora', () => {
  assertEqual(mealStatuses(MEALS, at('05:00')), Array(7).fill('upcoming'));
});

test('focusMealIndex segue o relógio quando nada foi marcado', () => {
  assertEqual(focusMealIndex(MEALS, { done: {} }, at('12:45')), 3);
  assertEqual(focusMealIndex(MEALS, { done: {} }, at('05:00')), 0);
});

test('focusMealIndex pula para a próxima refeição depois de marcar a atual', () => {
  assertEqual(focusMealIndex(MEALS, { done: { almoco: true } }, at('12:45')), 4);
});

test('focusMealIndex pula várias refeições marcadas seguidas', () => {
  const done = { almoco: true, 'lanche-tarde': true };
  assertEqual(focusMealIndex(MEALS, { done }, at('12:45')), 5);
});

test('focusMealIndex para na última refeição quando tudo já foi marcado', () => {
  const done = Object.fromEntries(MEALS.map((meal) => [meal.id, true]));
  assertEqual(focusMealIndex(MEALS, { done }, at('12:45')), MEALS.length - 1);
});

test('focusMealIndex ignora refeições já marcadas que ficaram para trás', () => {
  // Café marcado de manhã não deve mexer no foco da tarde.
  assertEqual(focusMealIndex(MEALS, { done: { cafe: true } }, at('17:30')), 4);
});

// ---------------------------------------------------------------- state.js

test('dateKey usa data local no formato YYYY-MM-DD', () => {
  assertEqual(dateKey(new Date(2026, 7, 24, 23, 30)), '2026-08-24');
  assertEqual(dateKey(new Date(2026, 0, 5, 0, 1)), '2026-01-05');
});

test('normalizeState conserta lixo sem lançar erro', () => {
  const s = normalizeState(null, '2026-08-24');
  assertEqual(s.date, '2026-08-24');
  assertEqual(s.picks, {});
  const t = normalizeState({ picks: 'oops', done: 5, settings: null }, '2026-08-24');
  assertEqual(t.picks, {});
  assertEqual(t.done, {});
  assertEqual(t.settings.notifications, false);
});

test('rolloverIfNeeded re-sorteia em dia novo, mantendo as configurações', () => {
  let s = defaultState('2026-08-23');
  s.settings.notifications = true;
  s = rollDay(MEALS, s, { rng: seededRng(4) });
  s.done.cafe = true;
  s.locked['cafe/default/proteina'] = true;
  const rolled = rolloverIfNeeded(s, MEALS, '2026-08-24', { rng: seededRng(9) });
  assertEqual(rolled.date, '2026-08-24');
  assertEqual(rolled.done, {});
  assertEqual(rolled.locked, {});
  assertEqual(rolled.settings.notifications, true);
  assert(JSON.stringify(rolled.picks) !== JSON.stringify(s.picks), 'escolhas devem mudar no dia novo');
});

test('rolloverIfNeeded não mexe em nada no mesmo dia', () => {
  let s = rollDay(MEALS, defaultState('2026-08-24'), { rng: seededRng(4) });
  s.done.cafe = true;
  const same = rolloverIfNeeded(s, MEALS, '2026-08-24', { rng: seededRng(9) });
  assertEqual(same.picks, s.picks);
  assertEqual(same.done, { cafe: true });
});

test('setPick troca a escolha e trava a categoria', () => {
  const s = rollDay(MEALS, defaultState('2026-08-24'), { rng: seededRng(4) });
  const next = setPick(s, 'cafe/default/proteina', 'atum');
  assertEqual(next.picks['cafe/default/proteina'], ['atum']);
  assertEqual(next.locked['cafe/default/proteina'], true);
});

test('togglePick adiciona e remove em categoria de múltipla escolha', () => {
  const s = rollDay(MEALS, defaultState('2026-08-24'), { rng: seededRng(4) });
  const key = 'almoco/default/vegetais';
  const withTomate = togglePick(s, key, 'tomate');
  assert(withTomate.picks[key].includes('tomate'), 'tomate deve entrar');
  const without = togglePick(withTomate, key, 'tomate');
  assert(!without.picks[key].includes('tomate'), 'tomate deve sair');
});

test('togglePick nunca esvazia a categoria por completo', () => {
  let s = rollDay(MEALS, defaultState('2026-08-24'), { rng: seededRng(4) });
  const key = 'almoco/default/vegetais';
  s.picks[key] = ['tomate'];
  const next = togglePick(s, key, 'tomate');
  assertEqual(next.picks[key], ['tomate']);
});

test('leitura e escrita sobrevivem a um storage quebrado', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const broken = {
    getItem() { throw new Error('acesso negado'); },
    setItem() { throw new Error('cota excedida'); },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: broken, configurable: true });
  try {
    assertEqual(readStored(), null, 'leitura com erro deve virar null');
    assertEqual(writeStored(defaultState('2026-08-24')), false, 'escrita com erro deve devolver false');
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
});

test('storage com JSON corrompido cai num estado limpo', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    value: { getItem: () => '{isto nao e json', setItem: () => {} },
    configurable: true,
  });
  try {
    const s = loadState(MEALS, new Date(2026, 7, 24, 12, 0));
    assertEqual(s.date, '2026-08-24');
    assert(Object.keys(s.picks).length > 0, 'deve sortear um dia novo');
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
});

test('doneCount conta só as refeições marcadas', () => {
  assertEqual(doneCount({ done: { cafe: true, jantar: true, almoco: false } }), 2);
  assertEqual(doneCount({ done: {} }), 0);
});

test('estado é tratado como imutável pelos redutores', () => {
  const s = rollDay(MEALS, defaultState('2026-08-24'), { rng: seededRng(4) });
  const before = JSON.stringify(s);
  setPick(s, 'cafe/default/proteina', 'atum');
  togglePick(s, 'almoco/default/vegetais', 'tomate');
  assertEqual(JSON.stringify(s), before, 'o estado original não pode ser mutado');
});

export function runTests() {
  return results;
}

// Execução direta no node.
if (typeof process !== 'undefined' && process.argv && process.argv[1] && process.argv[1].includes('tests.js')) {
  const failed = results.filter((r) => !r.ok);
  results.forEach((r) => console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : ' -> ' + r.message}`));
  console.log(`\n${results.length - failed.length}/${results.length} passaram`);
  if (failed.length) process.exitCode = 1;
}
