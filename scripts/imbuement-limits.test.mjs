import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  exceededImbuementLimits,
  imbuementLimit,
  remainingQuantity,
  totalForImbuement,
} from '../src/imbuement-limits.ts'
import { exportBudget, importBudget } from '../src/budget.ts'
import { useBudgetStore } from '../src/budget-store.ts'

const double = [
  'vampirism',
  'void',
  'slash',
  'chop',
  'bash',
  'punch',
  'precision',
  'epiphany',
  'blockade',
  'lich-shroud',
  'snake-skin',
  'quara-scale',
  'dragon-hide',
  'cloud-fabric',
  'demon-presence',
]
const single = [
  'strike',
  'reap',
  'venom',
  'frost',
  'scorch',
  'electrify',
  'swiftness',
  'vibrancy',
  'featherweight',
]
const settings = { tokenPrice: null, includeApplicationFee: true }
const order = (id, tier = 'Basic', quantity = 1) => ({ id, tier, quantity })

function reset(orders = []) {
  useBudgetStore.setState({ budget: { ...settings, prices: {}, orders } })
}

test('every catalog imbuement has its supplied limit', async () => {
  const catalog = JSON.parse(
    await readFile(
      new URL('../src/data/imbuements.json', import.meta.url),
      'utf8',
    ),
  )
  assert.deepEqual(
    catalog.entries.map(({ id }) => id).sort(),
    [...double, ...single].sort(),
  )
  for (const id of double) assert.equal(imbuementLimit(id), 2, id)
  for (const id of single) assert.equal(imbuementLimit(id), 1, id)
  assert.equal(imbuementLimit('unknown'), undefined)
  assert.equal(imbuementLimit('constructor'), undefined)
})

test('counts quantities across tiers and limits additions', () => {
  reset()
  const { addOrder } = useBudgetStore.getState()
  assert.equal(addOrder({ ...order('vampirism'), ...settings }), undefined)
  assert.equal(
    addOrder({ ...order('vampirism', 'Powerful'), ...settings }),
    undefined,
  )
  assert.ok(addOrder({ ...order('vampirism', 'Intricate'), ...settings }))
  assert.equal(addOrder({ ...order('strike'), ...settings }), undefined)
  assert.ok(addOrder({ ...order('strike', 'Powerful'), ...settings }))
  assert.ok(addOrder({ ...order('void', 'Basic', 3), ...settings }))
  assert.ok(addOrder({ ...order('void', 'Basic', -1), ...settings }))
  assert.ok(addOrder({ ...order('unknown'), ...settings }))
  const { orders } = useBudgetStore.getState().budget
  assert.equal(totalForImbuement(orders, 'vampirism'), 2)
  assert.equal(remainingQuantity(orders, 'vampirism'), 0)
  assert.equal(remainingQuantity(orders, 'void'), 2)
})

test('editing and undo respect the remaining quantity across tiers', () => {
  reset([order('void'), order('void', 'Powerful')])
  const { changeOrder, removeOrder, restoreOrder, addOrder } =
    useBudgetStore.getState()
  assert.ok(changeOrder(order('void'), 2))
  assert.equal(changeOrder(order('void', 'Powerful'), 1), undefined)
  const removed = removeOrder(order('void'))
  assert.equal(
    addOrder({ ...order('void', 'Intricate'), ...settings }),
    undefined,
  )
  assert.equal(restoreOrder(removed), false)
  removeOrder(order('void', 'Intricate'))
  assert.equal(changeOrder(order('void', 'Powerful'), 2), undefined)
  assert.ok(changeOrder(order('void', 'Powerful'), 3))
})

test('legacy budgets retain costs and can be corrected without increasing violations', () => {
  const budget = {
    ...settings,
    prices: {},
    orders: [order('vampirism', 'Basic', 5)],
  }
  const restored = importBudget(exportBudget(budget))
  assert.deepEqual(restored, budget)
  assert.deepEqual(exceededImbuementLimits(restored.orders), ['vampirism'])
  reset(restored.orders)
  const { changeOrder, addOrder } = useBudgetStore.getState()
  assert.ok(changeOrder(order('vampirism'), 6))
  assert.ok(addOrder({ ...order('vampirism', 'Powerful'), ...settings }))
  assert.equal(changeOrder(order('vampirism'), 3), undefined)
  assert.equal(changeOrder(order('vampirism'), 2), undefined)
  assert.deepEqual(
    exceededImbuementLimits(useBudgetStore.getState().budget.orders),
    [],
  )
})
