// Consultas puras sobre a árvore de dados do plano. Sem DOM, sem storage.

export function keyFor(mealId, variantId, categoryId) {
  return `${mealId}/${variantId}/${categoryId}`;
}

export function findMeal(meals, mealId) {
  return meals.find((meal) => meal.id === mealId);
}

export function findVariant(meal, variantId) {
  return meal.variants.find((variant) => variant.id === variantId);
}

export function findCategory(variant, categoryId) {
  return variant.categories.find((category) => category.id === categoryId);
}

export function findOption(category, optionId) {
  return category.options.find((option) => option.id === optionId);
}

// Variante escolhida para hoje; cai na primeira quando não há escolha válida.
export function activeVariant(meal, variantChoices) {
  const chosenId = variantChoices ? variantChoices[meal.id] : undefined;
  return findVariant(meal, chosenId) || meal.variants[0];
}

export function hasVariants(meal) {
  return meal.variants.length > 1;
}

// Nomes das opções escolhidas em uma categoria, na ordem em que aparecem no plano.
export function pickedOptions(category, pickedIds) {
  if (!Array.isArray(pickedIds)) return [];
  return category.options.filter((option) => pickedIds.includes(option.id));
}
