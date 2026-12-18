export const tiers = ['Basic', 'Intricate', 'Powerful'] as const
export type Tier = (typeof tiers)[number]
const fees: Record<Tier, number> = {
  Basic: 7500,
  Intricate: 60000,
  Powerful: 250000,
}
export const strategies = [0, 2, 4, 6] as const
export type Strategy = (typeof strategies)[number]

type Stack = { id: string; quantity: number }
export type Ingredient = Stack & { name: string; sprite: string }
export type Imbuement = {
  id: string
  name: string
  sprite: string
  effects: string[]
  items: Ingredient[]
  packages: { tokens: number; items: Stack[] }[]
}
export type Order = { id: string; tier: Tier; quantity: number }

export function totalApplicationFee(orders: Order[]) {
  return orders.reduce(
    (sum, { tier, quantity }) => sum + fees[tier] * quantity,
    0,
  )
}

export type Budget = {
  tokenPrice: number | null
  includeApplicationFee: boolean
  prices: Record<string, number>
  orders: Order[]
}
type Cost =
  { status: 'ready'; amount: number } | { status: 'missing' | 'unavailable' }
type Quote = { strategy: Strategy; cost: Cost }

export function ingredientsFor(imbuement: Imbuement, tier: Tier) {
  return imbuement.items.slice(0, tiers.indexOf(tier) + 1)
}

function quantityAfterExchange(ingredient: Stack, exchanged?: Stack[]) {
  const covered =
    exchanged?.find(({ id }) => id === ingredient.id)?.quantity ?? 0
  return Math.max(0, ingredient.quantity - covered)
}

export function quoteOrder(
  order: Order,
  entry: Imbuement | undefined,
  budget: Budget,
): Order & {
  entry: Imbuement | undefined
  quotes: Quote[]
  cheapest: number | null
  winners: Strategy[]
  provisional: boolean
} {
  if (!entry) {
    return {
      ...order,
      entry,
      quotes: strategies.map((strategy): Quote => ({
        strategy,
        cost: { status: 'unavailable' },
      })),
      cheapest: null,
      winners: [],
      provisional: false,
    }
  }
  const ingredients = ingredientsFor(entry, order.tier)
  const quotes: Quote[] = strategies.map((strategy) => {
    const exchange = entry.packages.find(({ tokens }) => tokens === strategy)
    if (strategy && (!exchange || strategy > ingredients.length * 2)) {
      return { strategy, cost: { status: 'unavailable' } }
    }
    if (strategy && budget.tokenPrice === null) {
      return { strategy, cost: { status: 'missing' } }
    }
    const applicationFee =
      budget.includeApplicationFee === false ? 0 : fees[order.tier]
    let unitCost = applicationFee + strategy * (budget.tokenPrice ?? 0)
    for (const ingredient of ingredients) {
      const required = quantityAfterExchange(ingredient, exchange?.items)
      if (!required) continue
      const price = budget.prices[ingredient.id]
      if (price === undefined) return { strategy, cost: { status: 'missing' } }
      unitCost += required * price
    }
    return {
      strategy,
      cost: { status: 'ready', amount: unitCost * order.quantity },
    }
  })

  const ready = quotes.flatMap(({ cost }) =>
    cost.status === 'ready' ? [cost.amount] : [],
  )
  const cheapest = ready.length ? Math.min(...ready) : null
  const winners = quotes
    .filter(({ cost }) => cost.status === 'ready' && cost.amount === cheapest)
    .map(({ strategy }) => strategy)
  return {
    ...order,
    entry,
    quotes,
    cheapest,
    winners,
    provisional: quotes.some(({ cost }) => cost.status === 'missing'),
  }
}

export type QuoteRow = ReturnType<typeof quoteOrder>

export function summarize(rows: QuoteRow[]) {
  const amounts = strategies.map((strategy) => {
    let sum = 0
    for (const row of rows) {
      const direct = row.quotes[0].cost
      const selected =
        row.quotes.find((quote) => quote.strategy === strategy)?.cost ?? direct
      const cost = selected.status === 'unavailable' ? direct : selected
      if (cost.status !== 'ready') return null
      sum += cost.amount
    }
    return sum
  })
  let best: number | null = 0
  let bestTokens: number | null = 0
  for (const row of rows) {
    const strategy = row.winners[0]
    if (row.cheapest === null || strategy === undefined) {
      best = null
      bestTokens = null
      break
    }
    best += row.cheapest
    bestTokens += strategy * row.quantity
  }
  return {
    amounts,
    best,
    bestTokens,
    bestItems:
      bestTokens === null
        ? null
        : ingredientsNeeded(rows, (row) => row.winners[0]),
    provisional: rows.some((row) => row.provisional),
  }
}

export function ingredientsNeeded(
  rows: QuoteRow[],
  strategyFor?: (row: QuoteRow) => Strategy,
) {
  const ingredients = new Map<string, Ingredient>()
  for (const row of rows) {
    if (!row.entry) continue
    const strategy = strategyFor?.(row)
    const exchange = row.entry.packages.find(
      ({ tokens }) => tokens === strategy,
    )
    for (const item of ingredientsFor(row.entry, row.tier)) {
      const remaining = quantityAfterExchange(item, exchange?.items)
      if (remaining === 0) continue
      const previous = ingredients.get(item.id)?.quantity ?? 0
      ingredients.set(item.id, {
        ...item,
        quantity: previous + remaining * row.quantity,
      })
    }
  }
  return [...ingredients.values()].sort(
    (a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name),
  )
}

export function ingredientsByImbuement(rows: QuoteRow[]) {
  const groups = new Map<string, { entry: Imbuement; rows: QuoteRow[] }>()
  for (const row of rows) {
    if (!row.entry) continue
    const group = groups.get(row.id)
    if (group) group.rows.push(row)
    else groups.set(row.id, { entry: row.entry, rows: [row] })
  }

  return [...groups.values()].map(({ entry, rows }) => ({
    entry,
    items: ingredientsNeeded(rows),
  }))
}

const storageKey = 'tibia-imbuements-budget-v1'

function validPrice(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 999_999_999_999
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validId(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
}

function validOrder(value: unknown): value is Order {
  return (
    isRecord(value) &&
    validId(value.id) &&
    tiers.some((tier) => tier === value.tier) &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1 &&
    value.quantity <= 999
  )
}

export function exportBudget(budget: Budget): string {
  return JSON.stringify({ version: 1, ...budget }, null, 2) + '\n'
}

export function importBudget(text: string): Budget {
  let file: unknown
  try {
    file = JSON.parse(text)
  } catch {
    throw new Error('O arquivo não contém um JSON válido.')
  }
  if (!isRecord(file) || file.version !== 1) {
    throw new Error('Versão de configuração incompatível.')
  }
  const { tokenPrice, prices, orders, includeApplicationFee } = file
  if (
    includeApplicationFee !== undefined &&
    typeof includeApplicationFee !== 'boolean'
  ) {
    throw new Error('A preferência da taxa de aplicação é inválida.')
  }
  if (tokenPrice !== null && !validPrice(tokenPrice)) {
    throw new Error('Preço do Gold Token inválido.')
  }
  if (
    !isRecord(prices) ||
    Object.entries(prices).some(
      ([id, price]) => !validId(id) || !validPrice(price),
    )
  ) {
    throw new Error('A configuração contém preços de ingredientes inválidos.')
  }
  if (!Array.isArray(orders) || !orders.every(validOrder)) {
    throw new Error('A configuração contém linhas de imbuement inválidas.')
  }
  if (
    new Set(orders.map(({ id, tier }) => id + ':' + tier)).size !==
    orders.length
  ) {
    throw new Error(
      'A configuração contém linhas duplicadas de imbuement e nível.',
    )
  }
  return {
    tokenPrice,
    includeApplicationFee: includeApplicationFee !== false,
    prices: prices as Budget['prices'],
    orders: orders.map(({ id, tier, quantity }) => ({ id, tier, quantity })),
  }
}

export function readBudget(): Budget {
  const empty: Budget = {
    orders: [],
    prices: {},
    tokenPrice: null,
    includeApplicationFee: true,
  }
  try {
    const saved = JSON.parse(
      localStorage.getItem(storageKey) ?? 'null',
    ) as unknown
    if (!isRecord(saved)) return empty
    return {
      tokenPrice: validPrice(saved.tokenPrice) ? saved.tokenPrice : null,
      includeApplicationFee: saved.includeApplicationFee !== false,
      orders: Array.isArray(saved.orders)
        ? saved.orders.filter(validOrder)
        : [],
      prices: Object.fromEntries(
        (isRecord(saved.prices) ? Object.entries(saved.prices) : []).flatMap(
          ([id, price]) =>
            validId(id) && validPrice(price) ? [[id, price]] : [],
        ),
      ),
    }
  } catch {
    return empty
  }
}

export function saveBudget(budget: Budget) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(budget))
  } catch {
    // The budget remains available in memory when browser storage is disabled.
  }
}
