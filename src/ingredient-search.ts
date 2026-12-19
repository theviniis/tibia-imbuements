import type { ingredientsByImbuement } from './budget'

export function filterIngredientGroups(
  groups: ReturnType<typeof ingredientsByImbuement>,
  query: string,
) {
  const term = query.trim().toLowerCase()
  if (!term) return groups

  return groups
    .map(({ entry, items }) => ({
      entry,
      items: entry.name.toLowerCase().includes(term)
        ? items
        : items.filter(({ name }) => name.toLowerCase().includes(term)),
    }))
    .filter(({ items }) => items.length > 0)
}
