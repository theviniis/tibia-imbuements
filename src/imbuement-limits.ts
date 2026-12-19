// Maximum quantities from the supplied table. Equipment and slots are not used.
const limits: Readonly<Record<string, number>> = {
  vampirism: 2,
  void: 2,
  strike: 1,
  slash: 2,
  chop: 2,
  bash: 2,
  punch: 2,
  precision: 2,
  epiphany: 2,
  blockade: 2,
  'lich-shroud': 2,
  'snake-skin': 2,
  'quara-scale': 2,
  'dragon-hide': 2,
  'cloud-fabric': 2,
  'demon-presence': 2,
  reap: 1,
  venom: 1,
  frost: 1,
  scorch: 1,
  electrify: 1,
  swiftness: 1,
  vibrancy: 1,
  featherweight: 1,
}

type Selection = { id: string; tier: string; quantity: number }

export function imbuementLimit(id: string): number | undefined {
  return Object.hasOwn(limits, id) ? limits[id] : undefined
}

export function totalForImbuement(
  orders: readonly Selection[],
  id: string,
  excludingTier?: string,
): number {
  return orders.reduce(
    (total, order) =>
      order.id === id && order.tier !== excludingTier
        ? total + order.quantity
        : total,
    0,
  )
}

export function remainingQuantity(
  orders: readonly Selection[],
  id: string,
  excludingTier?: string,
): number {
  const limit = imbuementLimit(id)
  return limit === undefined
    ? 0
    : Math.max(0, limit - totalForImbuement(orders, id, excludingTier))
}

export function exceededImbuementLimits(
  orders: readonly Selection[],
): string[] {
  return [...new Set(orders.map(({ id }) => id))].filter((id) => {
    const limit = imbuementLimit(id)
    return limit !== undefined && totalForImbuement(orders, id) > limit
  })
}
