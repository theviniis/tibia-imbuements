import assert from 'node:assert/strict'
import test from 'node:test'
import { useBudgetStore } from '../src/budget-store.ts'

const settings = { tokenPrice: null, includeApplicationFee: true }
const basic = { id: 'vampirism', tier: 'Basic', quantity: 3 }
const powerful = { ...basic, tier: 'Powerful' }

test('quantities above the old cap can be added, edited and restored across tiers', () => {
  useBudgetStore.setState({ budget: { ...settings, prices: {}, orders: [] } })
  const { addOrder, changeOrder, removeOrder, restoreOrder } =
    useBudgetStore.getState()
  assert.equal(addOrder({ ...basic, ...settings }), undefined)
  assert.equal(addOrder({ ...powerful, ...settings }), undefined)
  assert.equal(addOrder({ ...basic, ...settings }), undefined)
  assert.equal(changeOrder(powerful, 5), undefined)
  const removed = removeOrder(basic)
  assert.equal(restoreOrder(removed), true)
  assert.deepEqual(useBudgetStore.getState().budget.orders, [
    { ...basic, quantity: 6 },
    { ...powerful, quantity: 5 },
  ])
  assert.ok(addOrder({ ...basic, ...settings, quantity: 994 }))
})
