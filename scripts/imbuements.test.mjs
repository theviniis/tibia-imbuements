import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import {
  exportBudget,
  importBudget,
  ingredientsNeeded,
  quoteOrder,
  readBudget,
  saveBudget,
  summarize,
} from '../src/budget.ts'
import {
  exchangeNames,
  parseWiki,
  publish,
  validate,
} from './scrape-imbuements.mjs'

const seed = JSON.parse(
  await readFile(
    new URL('../src/data/imbuements.json', import.meta.url),
    'utf8',
  ),
)
const entries = new Map(seed.entries.map((entry) => [entry.id, entry]))
const budget = {
  prices: {
    'rope-belt': 1000,
    'silencer-claws': 2000,
    'some-grimeleech-wings': 3000,
  },
  tokenPrice: 15000,
  includeApplicationFee: true,
  orders: [],
}
const voidOrder = { id: 'void', tier: 'Powerful', quantity: 2 }

test('round-trips backups including pending and zero prices and unknown catalog references', () => {
  const original = {
    tokenPrice: null,
    includeApplicationFee: false,
    prices: { 'rope-belt': 0, 'future-ingredient': 75 },
    orders: [voidOrder, { id: 'future-imbuement', tier: 'Basic', quantity: 1 }],
  }
  const file = exportBudget(original)
  assert.equal(JSON.parse(file).version, 1)
  assert.deepEqual(importBudget(file), original)
  assert.equal(
    importBudget(exportBudget({ ...original, tokenPrice: 0 })).tokenPrice,
    0,
  )
})

test('rejects malformed and incompatible backups without returning partial data', () => {
  const valid = { ...budget, version: 1, orders: [voidOrder] }
  assert.throws(() => importBudget('{'), /JSON/)
  for (const change of [
    { version: 2 },
    { tokenPrice: -1 },
    { includeApplicationFee: 'false' },
    { prices: { 'rope-belt': 1_000_000_000_000 } },
    { prices: [] },
    { orders: [{ ...voidOrder, quantity: 1000 }] },
    { orders: [{ ...voidOrder, tier: 'Invalid' }] },
    { orders: [voidOrder, voidOrder] },
  ]) {
    assert.throws(() => importBudget(JSON.stringify({ ...valid, ...change })))
  }
})

test('retains a legacy order through missing and restored catalog entries', (t) => {
  const original = { ...budget, orders: [voidOrder] }
  const key = 'tibia-imbuements-budget-v1'
  const legacy = {
    tokenPrice: original.tokenPrice,
    prices: original.prices,
    orders: original.orders,
  }
  const storage = new Map([[key, JSON.stringify(legacy)]])
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key),
      setItem: (key, value) => storage.set(key, value),
    },
  })
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  const saved = readBudget()
  assert.equal(
    importBudget(JSON.stringify({ ...legacy, version: 1 }))
      .includeApplicationFee,
    true,
  )
  const missing = quoteOrder(saved.orders[0], undefined, saved)
  assert.deepEqual(ingredientsNeeded([missing]), [])
  assert.deepEqual(summarize([missing]).amounts, [null, null, null, null])
  assert.equal(summarize([missing]).best, null)
  assert.equal(summarize([missing]).bestTokens, null)
  assert.equal(summarize([missing]).bestItems, null)
  saveBudget(saved)
  assert.deepEqual(readBudget(), original)
  const restored = quoteOrder(
    readBudget().orders[0],
    entries.get('void'),
    saved,
  )
  assert.equal(summarize([restored]).best, 650000)
})

test('uses only item and token costs when the application fee is excluded', () => {
  const row = quoteOrder(voidOrder, entries.get('void'), {
    ...budget,
    includeApplicationFee: false,
  })
  assert.deepEqual(
    row.quotes.map(({ cost }) => cost.amount),
    [180000, 190000, 150000, 180000],
  )
  assert.equal(summarize([row]).best / seed.durationHours, 7500)
})

test('quotes cumulative Yana exchanges, missing ingredients and the application fee per unit', () => {
  const row = quoteOrder(voidOrder, entries.get('void'), budget)
  assert.deepEqual(
    row.quotes.map(({ cost }) => cost.amount),
    [680000, 690000, 650000, 680000],
  )
  assert.deepEqual(row.winners, [4])
  assert.equal(row.provisional, false)
  assert.equal(
    ingredientsNeeded([row]).find(({ id }) => id === 'rope-belt').quantity,
    50,
  )
  assert.equal(summarize([row]).best / seed.durationHours, 32500)
  assert.equal(summarize([row, row]).bestTokens, 16)
  assert.deepEqual(
    summarize([row, row]).bestItems.map(({ id, quantity }) => [id, quantity]),
    [['some-grimeleech-wings', 20]],
  )
})

test('Basic and Intricate only allow compatible packages; Epiphany falls back to items in totals', () => {
  const basic = quoteOrder(
    { ...voidOrder, tier: 'Basic' },
    entries.get('void'),
    budget,
  )
  assert.deepEqual(
    basic.quotes.map(({ cost }) => cost.status),
    ['ready', 'ready', 'unavailable', 'unavailable'],
  )
  assert.equal(basic.quotes[0].cost.amount, 65000)
  const intricate = quoteOrder(
    { ...voidOrder, tier: 'Intricate' },
    entries.get('void'),
    budget,
  )
  assert.equal(intricate.quotes[2].cost.amount, 240000)
  assert.equal(intricate.quotes[3].cost.status, 'unavailable')
  const entry = entries.get('epiphany')
  const prices = Object.fromEntries(entry.items.map(({ id }) => [id, 0]))
  const epiphany = quoteOrder(
    { id: 'epiphany', tier: 'Powerful', quantity: 1 },
    entry,
    { ...budget, prices },
  )
  assert.deepEqual(
    epiphany.quotes.map(({ cost }) => cost.status),
    ['ready', 'unavailable', 'unavailable', 'unavailable'],
  )
  assert.deepEqual(
    summarize([basic, epiphany]).amounts,
    [315000, 325000, 315000, 315000],
  )
})

test('missing prices are distinct from zero and ties preserve all cheapest methods', () => {
  const row = quoteOrder(voidOrder, entries.get('void'), {
    ...budget,
    prices: {},
  })
  assert.deepEqual(row.winners, [6])
  assert.equal(row.provisional, true)
  assert.deepEqual(summarize([row]), {
    amounts: [null, null, null, 680000],
    best: 680000,
    bestTokens: 12,
    bestItems: [],
    provisional: true,
  })
  const prices = Object.fromEntries(
    entries.get('void').items.map(({ id }) => [id, 0]),
  )
  const tie = quoteOrder(voidOrder, entries.get('void'), {
    ...budget,
    prices,
    tokenPrice: 0,
  })
  assert.deepEqual(tie.winners, [0, 2, 4, 6])
  assert.equal(summarize([row, tie]).bestTokens, 12)
  assert.deepEqual(
    summarize([row, tie]).bestItems.map(({ id, quantity }) => [id, quantity]),
    [
      ['rope-belt', 50],
      ['silencer-claws', 50],
      ['some-grimeleech-wings', 10],
    ],
  )
})

const wikiImg = (name) => '<img src="/images/' + name + '.png">'
const rows = seed.entries.map(
  (entry) =>
    '<tr><td>' +
    entry.name +
    ' (Efeito)</td><td>' +
    wikiImg('Imbuement-' + entry.id) +
    '</td>' +
    entry.items
      .map(
        (item) =>
          '<td>' +
          item.quantity +
          '</td><td>' +
          wikiImg(item.id) +
          item.name +
          '</td>',
      )
      .join('') +
    '</tr>',
)
const wikiPage =
  '<p>Os encantamentos duram 20 horas.</p><table><tr><th>Imbuement</th><th></th>' +
  ['Basic', 'Intricate', 'Powerful']
    .map((level) => '<th>Qtd.</th><th>Item ' + level + '</th>')
    .join('') +
  '</tr>' +
  rows.join('') +
  '</table>'
const yanaPage =
  '<table>' +
  exchangeNames
    .flatMap((id) => {
      const { items } = entries.get(id)
      return items.map(
        (_, index) =>
          '<tr><td>' +
          items
            .slice(0, index + 1)
            .map((item) => item.quantity + ' ' + item.name + 's')
            .join('<br>') +
          '</td><td>' +
          (index + 1) * 2 +
          ' Gold Tokens</td></tr>',
      )
    })
    .join('') +
  '</table>'
const tokenPage = wikiImg('Gold_Token')

test('the wiki parser extracts tier items, Yana packages and the token from HTML', () => {
  const parsed = parseWiki(wikiPage, yanaPage, tokenPage)
  validate(parsed)
  assert.equal(parsed.entries.length, seed.entries.length)
  for (const entry of parsed.entries) {
    assert.equal(entry.category, entries.get(entry.id).category, entry.id)
  }
  const entry = parsed.entries.find(({ id }) => id === 'void')
  assert.equal(entry.items[2].quantity, 5)
  assert.deepEqual(entry.packages[1].items, [
    { id: 'rope-belt', quantity: 25 },
    { id: 'silencer-claws', quantity: 25 },
  ])
  assert.match(parsed.token, /Gold_Token\.png$/)
  assert.throws(
    () =>
      parseWiki(
        wikiPage.replace('<td>20</td>', '<td></td>'),
        yanaPage,
        tokenPage,
      ),
    /Quantidade/,
  )
  assert.throws(() => parseWiki(wikiPage, '', tokenPage), /Pacote da Yana/)
})

test('publication preserves the previous catalog on a missing sprite and writes valid local paths on success', async () => {
  const root = await mkdtemp(join(tmpdir(), 'imbuements-'))
  try {
    const output = join(root, 'catalog.json')
    const sprites = join(root, 'sprites')
    await writeFile(output, 'previous')
    const parsed = parseWiki(wikiPage, yanaPage, tokenPage)
    await assert.rejects(
      publish(
        {
          ...parsed,
          entries: [
            { ...parsed.entries[0], category: 'unknown' },
            ...parsed.entries.slice(1),
          ],
        },
        output,
        sprites,
        async () => Buffer.from('not an image'),
      ),
      /Categoria inválida/,
    )
    assert.equal(await readFile(output, 'utf8'), 'previous')
    await assert.rejects(
      publish(parsed, output, sprites, async () => Buffer.from('not an image')),
      /sprite inválido/,
    )
    assert.equal(await readFile(output, 'utf8'), 'previous')
    const original = await readFile(
      new URL('../public/' + seed.token, import.meta.url),
    )
    await publish(parsed, output, sprites, async () => original)
    const catalog = JSON.parse(await readFile(output, 'utf8'))
    assert.deepEqual(await readFile(join(root, catalog.token)), original)
  } finally {
    await rm(root, { recursive: true, force: true })
  }
})
