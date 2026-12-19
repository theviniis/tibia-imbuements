import assert from 'node:assert/strict'
import { after, test } from 'node:test'

const previousStorage = Object.getOwnPropertyDescriptor(
  globalThis,
  'localStorage',
)
const storage = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  },
})
after(() => {
  if (previousStorage)
    Object.defineProperty(globalThis, 'localStorage', previousStorage)
  else delete globalThis.localStorage
})

const { useBudgetStore } = await import('../src/budget-store.ts')
const first = { id: 'void', tier: 'Basic', quantity: 3 }
const second = { id: 'power', tier: 'Intricate', quantity: 2 }
const third = { id: 'vampirism', tier: 'Powerful', quantity: 1 }
const storageKey = 'tibia-imbuements-budget-v1'

function resetOrders(orders) {
  useBudgetStore.setState({
    budget: {
      orders: orders.map((order) => ({ ...order })),
      prices: {},
      tokenPrice: null,
      includeApplicationFee: true,
    },
  })
}

test('undo restores the original quantity and position and persists the budget', () => {
  resetOrders([first, second, third])
  const { removeOrder, restoreOrder } = useBudgetStore.getState()
  const removed = removeOrder(second)
  assert.deepEqual(useBudgetStore.getState().budget.orders, [first, third])
  assert.equal(restoreOrder(removed), true)
  assert.deepEqual(useBudgetStore.getState().budget.orders, [
    first,
    second,
    third,
  ])
  assert.deepEqual(JSON.parse(storage.get(storageKey)).orders, [
    first,
    second,
    third,
  ])
})

test('independent undos preserve intervening changes', () => {
  resetOrders([first, second, third])
  const { removeOrder, restoreOrder, changeOrder, setTokenPrice } =
    useBudgetStore.getState()
  const removedFirst = removeOrder(first)
  const removedSecond = removeOrder(second)
  changeOrder(third, 9)
  setTokenPrice(123)
  assert.equal(restoreOrder(removedSecond), true)
  assert.equal(restoreOrder(removedFirst), true)
  assert.deepEqual(useBudgetStore.getState().budget.orders, [
    first,
    second,
    { ...third, quantity: 9 },
  ])
  assert.equal(useBudgetStore.getState().budget.tokenPrice, 123)
  assert.equal(JSON.parse(storage.get(storageKey)).tokenPrice, 123)
})

test('undo keeps a readmitted order unchanged and reports the conflict', () => {
  resetOrders([first])
  const { removeOrder, restoreOrder, addOrder } = useBudgetStore.getState()
  const removed = removeOrder(first)
  addOrder({
    ...first,
    quantity: 2,
    tokenPrice: null,
    includeApplicationFee: true,
  })
  const current = useBudgetStore.getState().budget
  assert.equal(restoreOrder(removed), false)
  assert.equal(useBudgetStore.getState().budget, current)
  assert.deepEqual(current.orders, [{ ...first, quantity: 2 }])
})

test('tiers are independent and restoration tolerates a shorter list', () => {
  const otherTier = { ...first, tier: 'Powerful' }
  resetOrders([second, third, first, otherTier])
  const { removeOrder, restoreOrder } = useBudgetStore.getState()
  const removed = removeOrder(first)
  removeOrder(second)
  removeOrder(third)
  assert.equal(removeOrder(second), undefined)
  assert.equal(restoreOrder(removed), true)
  assert.deepEqual(useBudgetStore.getState().budget.orders, [otherTier, first])
})
