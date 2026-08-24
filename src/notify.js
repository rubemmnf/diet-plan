// Lembretes de refeição.
//
// Limite real da plataforma: sem servidor de push não há como garantir um aviso
// horas depois de o app ser fechado. O que dá para fazer de graça é agendar
// timers enquanto o app está vivo (aberto ou em segundo plano recente) e mostrar
// um aviso dentro do app quando a refeição já passou sem ser marcada.
import { MEALS } from './data.js';
import { upcomingMeals, minutesUntil, currentMealIndex, isBeforeFirstMeal } from './schedule.js';

let timers = [];

export function isSupported() {
  return typeof Notification !== 'undefined';
}

export function permission() {
  return isSupported() ? Notification.permission : 'unsupported';
}

export async function requestPermission() {
  if (!isSupported()) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  try {
    return await Notification.requestPermission();
  } catch {
    return 'denied';
  }
}

async function show(title, body) {
  const options = { body, icon: 'icon.svg', badge: 'icon.svg', tag: 'refeicao', renotify: true };
  try {
    const registration = await navigator.serviceWorker?.ready;
    if (registration) {
      await registration.showNotification(title, options);
      return;
    }
  } catch {
    // cai para a Notification simples abaixo
  }
  try {
    new Notification(title, options);
  } catch {
    // navegador recusou; nada a fazer
  }
}

export function clearScheduled() {
  timers.forEach(clearTimeout);
  timers = [];
}

// Agenda as refeições que ainda faltam hoje. Só vale enquanto a página vive.
export function scheduleToday(now = new Date()) {
  clearScheduled();
  if (permission() !== 'granted') return 0;

  const pending = upcomingMeals(MEALS, now);
  pending.forEach((meal) => {
    const delayMs = minutesUntil(meal, now) * 60 * 1000 - (now.getSeconds() * 1000);
    if (delayMs <= 0) return;
    timers.push(setTimeout(() => {
      show(`${meal.emoji} ${meal.name}`, `${meal.time} — hora de comer. Abra o app para ver a escolha de hoje.`);
    }, delayMs));
  });
  return pending.length;
}

// Aviso dentro do app quando a refeição atual já passou e não foi marcada.
export function overdueMessage(state, now = new Date()) {
  if (isBeforeFirstMeal(MEALS, now)) return '';
  const meal = MEALS[currentMealIndex(MEALS, now)];
  if (state.done[meal.id]) return '';
  const lateBy = -minutesUntil(meal, now);
  if (lateBy < 20) return '';
  return `${meal.emoji} ${meal.name} (${meal.time}) ainda não foi marcada como feita.`;
}
