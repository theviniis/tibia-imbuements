import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { ingredientsByImbuement, quoteOrder } from '../src/budget.ts'
import { filterIngredientGroups } from '../src/ingredient-search.ts'

const catalog = JSON.parse(
  await readFile(
    new URL('../src/data/imbuements.json', import.meta.url),
    'utf8',
  ),
)
const entries = new Map(catalog.entries.map((entry) => [entry.id, entry]))
const budget = {
  prices: {},
  tokenPrice: null,
  includeApplicationFee: true,
  orders: [],
}
const orders = [
  { id: 'void', tier: 'Powerful', quantity: 2 },
  { id: 'vampirism', tier: 'Basic', quantity: 1 },
]
const groups = ingredientsByImbuement(
  orders.map((order) => quoteOrder(order, entries.get(order.id), budget)),
)

test('finds all required ingredients by partial, case-insensitive imbuement name', () => {
  const results = filterIngredientGroups(groups, '  VOI  ')
  assert.deepEqual(
    results.map(({ entry }) => entry.id),
    ['void'],
  )
  assert.deepEqual(results[0].items, groups[0].items)
  assert.equal(results[0].items.length, 3)
})

test('still finds individual ingredients and respects the selected tier', () => {
  const results = filterIngredientGroups(groups, 'rope belt')
  assert.deepEqual(
    results.map(({ entry }) => entry.id),
    ['void'],
  )
  assert.deepEqual(
    results[0].items.map(({ id }) => id),
    ['rope-belt'],
  )
  const basic = filterIngredientGroups(groups, 'vampirism')
  assert.equal(basic[0].items.length, 1)
})

test('returns all groups for an empty query and no results for unknown terms', () => {
  assert.deepEqual(filterIngredientGroups(groups, '  '), groups)
  assert.deepEqual(filterIngredientGroups(groups, 'unknown'), [])
})
