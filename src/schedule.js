// Qual refeição é a de agora. Puro: o relógio entra por parâmetro.

export function timeToMinutes(hhmm) {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return hours * 60 + minutes;
}

export function minutesOfDay(date) {
  return date.getHours() * 60 + date.getMinutes();
}

// Índice da refeição em foco: a última cujo horário já chegou.
// Antes do café da manhã, o foco é a primeira refeição (ainda por vir).
export function currentMealIndex(meals, now = new Date()) {
  const nowMinutes = minutesOfDay(now);
  let index = 0;
  meals.forEach((meal, i) => {
    if (timeToMinutes(meal.time) <= nowMinutes) index = i;
  });
  return index;
}

export function isBeforeFirstMeal(meals, now = new Date()) {
  return minutesOfDay(now) < timeToMinutes(meals[0].time);
}

// 'past' | 'now' | 'upcoming' para cada refeição.
export function mealStatuses(meals, now = new Date()) {
  const current = currentMealIndex(meals, now);
  const beforeFirst = isBeforeFirstMeal(meals, now);
  return meals.map((_, i) => {
    if (i < current) return 'past';
    if (i === current) return beforeFirst ? 'upcoming' : 'now';
    return 'upcoming';
  });
}

// Minutos até o horário da refeição; negativo se já passou.
export function minutesUntil(meal, now = new Date()) {
  return timeToMinutes(meal.time) - minutesOfDay(now);
}

// Refeições de hoje que ainda não chegaram, para agendar lembretes.
export function upcomingMeals(meals, now = new Date()) {
  return meals.filter((meal) => minutesUntil(meal, now) > 0);
}
