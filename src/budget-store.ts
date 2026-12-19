import { create } from 'zustand'
import { readBudget, saveBudget, type Budget, type Order } from './budget.ts'
import { imbuementLimit, remainingQuantity } from './imbuement-limits.ts'

export const maxOrderQuantity = 999

type BudgetSettings = Pick<Budget, 'tokenPrice' | 'includeApplicationFee'>
type RemovedOrder = { order: Order; index: number }

type BudgetStore = {
  budget: Budget
  setTokenPrice: (tokenPrice: number | null) => void
  setApplicationFee: (includeApplicationFee: boolean) => void
  setIngredientPrice: (id: string, price: number | null) => void
  addOrder: (values: Order & BudgetSettings) => string | void
  changeOrder: (
    order: Pick<Order, 'id' | 'tier'>,
    quantity: number,
  ) => string | void
  removeOrder: (order: Pick<Order, 'id' | 'tier'>) => RemovedOrder | undefined
  restoreOrder: (removed: RemovedOrder) => boolean
}

export const useBudgetStore = create<BudgetStore>()((set, get) => ({
  budget: readBudget(),
  setTokenPrice: (tokenPrice) =>
    set(({ budget }) => ({ budget: { ...budget, tokenPrice } })),
  setApplicationFee: (includeApplicationFee) =>
    set(({ budget }) => ({ budget: { ...budget, includeApplicationFee } })),
  setIngredientPrice: (id, price) =>
    set(({ budget }) => {
      const prices = { ...budget.prices }
      if (price === null) delete prices[id]
      else prices[id] = price
      return { budget: { ...budget, prices } }
    }),
  addOrder: ({ id, tier, quantity, tokenPrice, includeApplicationFee }) => {
    const { budget } = get()
    if (imbuementLimit(id) === undefined)
      return 'Este imbuement não possui limite definido.'
    if (!Number.isInteger(quantity) || quantity < 1)
      return 'Informe uma quantidade válida.'
    const existing = budget.orders.find(
      (order) => order.id === id && order.tier === tier,
    )
    const remaining = remainingQuantity(budget.orders, id)
    if (quantity > remaining) {
      return remaining === 0
        ? 'Este imbuement já atingiu o limite de quantidade.'
        : `Você ainda pode adicionar ${remaining} deste imbuement.`
    }

    set({
      budget: {
        ...budget,
        tokenPrice,
        includeApplicationFee,
        orders: existing
          ? budget.orders.map((order) =>
              order === existing
                ? { ...order, quantity: order.quantity + quantity }
                : order,
            )
          : [...budget.orders, { id, tier, quantity }],
      },
    })
  },
  changeOrder: ({ id, tier }, quantity) => {
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > maxOrderQuantity
    ) {
      return 'Informe uma quantidade válida.'
    }
    const { budget } = get()
    const existing = budget.orders.find(
      (order) => order.id === id && order.tier === tier,
    )
    if (!existing) return 'Este imbuement não está no orçamento.'
    // Allow older budgets above the limit to be reduced without losing data.
    if (
      quantity > existing.quantity &&
      quantity > remainingQuantity(budget.orders, id, tier)
    ) {
      return 'A quantidade excede o limite deste imbuement.'
    }
    set(({ budget }) => ({
      budget: {
        ...budget,
        orders: budget.orders.map((order) =>
          order.id === id && order.tier === tier
            ? { ...order, quantity }
            : order,
        ),
      },
    }))
  },
  removeOrder: ({ id, tier }) => {
    const { budget } = get()
    const index = budget.orders.findIndex(
      (order) => order.id === id && order.tier === tier,
    )
    if (index === -1) return
    const order = { ...budget.orders[index] }
    set({
      budget: {
        ...budget,
        orders: budget.orders.filter((_, position) => position !== index),
      },
    })
    return { order, index }
  },
  restoreOrder: ({ order, index }) => {
    const { budget } = get()
    if (
      budget.orders.some(
        (current) => current.id === order.id && current.tier === order.tier,
      )
    ) {
      return false
    }
    if (
      imbuementLimit(order.id) !== undefined &&
      order.quantity > remainingQuantity(budget.orders, order.id)
    ) {
      return false
    }
    const orders = [...budget.orders]
    orders.splice(Math.min(index, orders.length), 0, order)
    set({ budget: { ...budget, orders } })
    return true
  },
}))

useBudgetStore.subscribe(({ budget }, previous) => {
  if (budget !== previous.budget) saveBudget(budget)
})
