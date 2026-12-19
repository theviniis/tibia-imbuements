import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { load } from 'cheerio'

const wiki = 'https://www.tibiawiki.com.br/wiki/'
const alternate = 'https://tibia.gg/en/articles/imbuing'
const alternateToken = 'https://tibia.gg/en/wiki/gold-token'
export const exchangeNames = ['strike', 'vampirism', 'void']
const costs = [2, 4, 6]
const tokenPage = new URL('Gold_Token', wiki).href

// The TibiaWiki recipes use the same imbuement IDs as the TibiaGG table.
const categoryIds = {
  'elemental-damage': ['electrify', 'frost', 'reap', 'scorch', 'venom'],
  leech: ['vampirism', 'void'],
  critical: ['strike'],
  'elemental-protection': [
    'cloud-fabric',
    'demon-presence',
    'dragon-hide',
    'lich-shroud',
    'quara-scale',
    'snake-skin',
  ],
  'skill-boost': [
    'bash',
    'blockade',
    'chop',
    'epiphany',
    'precision',
    'punch',
    'slash',
  ],
  support: ['featherweight', 'swiftness', 'vibrancy'],
}
const wikiCategories = new Map(
  Object.entries(categoryIds).flatMap(([category, ids]) =>
    ids.map((id) => [id, category]),
  ),
)

const clean = (text) => text.replace(/\s+/g, ' ').trim()
const itemName = (text) => clean(text).replace(/ \(Item\)$/i, '')
const slug = (text) =>
  clean(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

function check(condition, message) {
  if (!condition) throw new Error(message)
}

function image($, element, base) {
  const path = $(element).attr('data-src') || $(element).attr('src')
  check(path, 'Sprite ausente na página ' + base)
  const url = new URL(path, base)
  check(url.protocol === 'https:', 'Endereço de sprite inválido: ' + url.href)
  return url.href
}

function quantity(text) {
  const value = Number(clean(text))
  check(
    Number.isSafeInteger(value) && value > 0,
    'Quantidade inválida: ' + text,
  )
  return value
}

function recipe($, cells, offset, base) {
  return costs.map((_, index) => {
    const countCell = cells.eq(offset + index * 2)
    const itemCell = cells.eq(offset + index * 2 + 1)
    const name = itemName(itemCell.text())
    return {
      id: slug(name),
      name,
      quantity: quantity(countCell.text()),
      sprite: image($, itemCell.find('img').first(), base),
    }
  })
}

export function parseWiki(imbuementsHtml, yanaHtml, tokenHtml) {
  const base = new URL('Imbuements', wiki).href
  const $ = load(imbuementsHtml)
  const entries = []
  $('table').each((_, table) => {
    const rows = $(table)
      .find('tr')
      .filter((_, row) => $(row).closest('table').is(table))
    const header = rows
      .toArray()
      .findIndex((row) =>
        /Item\s*Basic.*Item\s*Intricate.*Item\s*Powerful/i.test(
          clean($(row).text()),
        ),
      )
    if (header < 0) return
    rows.slice(header + 1).each((_, row) => {
      const cells = $(row).children('th, td')
      if (!cells.filter('td').length) return
      check(
        cells.length === 7 || cells.length === 8,
        'Linha de receita incompleta: ' + clean(cells.text()),
      )
      const [, name, effect] =
        /^([^()]+?)(?:\s*\((.+)\))?$/.exec(clean(cells.first().text())) ?? []
      check(name, 'Nome de imbuement ausente')
      const icons = cells.slice(0, cells.length - 6).find('img')
      const imbuementIcon = icons
        .filter((_, icon) => /imbuement/i.test($(icon).attr('src') || ''))
        .first()
      const icon = imbuementIcon.length ? imbuementIcon : icons.last()
      const id = slug(name)
      entries.push({
        id,
        name: clean(name),
        category: wikiCategories.get(id),
        effects: Array(3).fill(effect || ''),
        sprite: image($, icon, base),
        items: recipe($, cells, cells.length - 6, base),
        packages: [],
      })
    })
  })
  check(
    /\b20\s*horas\b/i.test(clean($('body').text())),
    'Duração dos imbuements não encontrada na wiki',
  )
  attachYanaPackages(entries, yanaHtml)
  const token = load(tokenHtml)
  return {
    durationHours: 20,
    entries,
    token: image(
      token,
      token('img')
        .filter((_, img) =>
          /gold.tok(en|ens)\.(gif|png|webp)/i.test(
            token(img).attr('src') || '',
          ),
        )
        .first(),
      tokenPage,
    ),
    source: base,
  }
}

function attachYanaPackages(entries, html) {
  const $ = load(html)
  const offers = $('tr')
    .toArray()
    .flatMap((row) => {
      const cells = $(row).children('td')
      if (cells.length !== 2) return []
      const price = /^(2|4|6)\s+Gold Tokens?$/i.exec(clean(cells.last().text()))
      if (!price) return []
      const names = []
      let cursor = 0
      const ingredients = clean(cells.first().text())
      for (const match of ingredients.matchAll(/(\d+)\s*([^\d]+)/g)) {
        if (match.index !== cursor) break
        names.push({ quantity: Number(match[1]), id: slug(match[2]) })
        cursor += match[0].length
      }
      return [{ tokens: Number(price[1]), names }]
    })
  for (const id of exchangeNames) {
    const entry = entries.find((item) => item.id === id)
    check(entry, 'Receita ausente: ' + id)
    entry.packages = costs.map((tokens, index) => {
      const items = entry.items.slice(0, index + 1)
      const offer = offers.find(
        (candidate) =>
          candidate.tokens === tokens &&
          candidate.names.length === items.length &&
          items.every((item, position) => {
            const actual = candidate.names[position]
            return (
              actual.quantity === item.quantity &&
              (actual.id === item.id || actual.id === item.id + 's')
            )
          }),
      )
      check(
        offer,
        'Pacote da Yana não encontrado: ' + id + ', ' + tokens + ' GT',
      )
      return {
        tokens,
        items: items.map(({ id, quantity }) => ({ id, quantity })),
      }
    })
  }
}

function parseTibiaGG(html, tokenHtml) {
  const $ = load(html)
  const table = $('table').filter((_, node) =>
    $(node).find('tr').first().text().includes('Materials (Powerful)'),
  )
  check(table.length === 1, 'Tabela de imbuements do TibiaGG não encontrada')
  const entries = table
    .find('tbody tr')
    .map((_, row) => {
      const cells = $(row).children('td')
      const name = clean(cells.first().text()).replace(/ \(Imbuement\)$/i, '')
      const id = slug(name)
      const items = cells
        .eq(5)
        .find('a')
        .map((_, link) => {
          const [, count, name] =
            /^(\d+)\s*×\s*(.+)$/.exec(clean($(link).text())) ?? []
          check(name, 'Ingrediente inválido: ' + $(link).text())
          return {
            id: slug(itemName(name)),
            name: itemName(name),
            quantity: quantity(count),
            sprite: image($, $(link).find('img'), alternate),
          }
        })
        .get()
      return {
        id,
        name,
        category: slug(cells.eq(1).text()),
        effects: cells
          .slice(2, 5)
          .map((_, cell) => clean($(cell).text()))
          .get(),
        sprite: image($, cells.first().find('img'), alternate),
        items,
        packages: exchangeNames.includes(id)
          ? costs.map((tokens, index) => ({
              tokens,
              items: items
                .slice(0, index + 1)
                .map(({ id, quantity }) => ({ id, quantity })),
            }))
          : [],
      }
    })
    .get()
  const token = load(tokenHtml)
  return {
    durationHours: 20,
    entries,
    source: alternate,
    token: image(token, token('img[alt="Gold Token"]').first(), alternateToken),
  }
}

export function validate(catalog) {
  const ids = new Set()
  check(
    catalog.entries.length >= 24,
    'Catálogo incompleto: esperados pelo menos 24 imbuements',
  )
  for (const entry of catalog.entries) {
    check(
      entry.id && entry.name && entry.sprite && !ids.has(entry.id),
      'Imbuement inválido ou duplicado: ' + entry.name,
    )
    ids.add(entry.id)
    check(
      Object.hasOwn(categoryIds, entry.category),
      'Categoria inválida ou ausente: ' + entry.name,
    )
    check(
      entry.items.length === 3 &&
        new Set(entry.items.map((item) => item.id)).size === 3,
      'Receita incompleta: ' + entry.name,
    )
    for (const item of entry.items) {
      check(item.id && item.sprite, 'Ingrediente inválido: ' + entry.name)
      quantity(String(item.quantity))
    }
    check(
      entry.packages.length === (exchangeNames.includes(entry.id) ? 3 : 0),
      'Pacotes inválidos: ' + entry.name,
    )
  }
  check(
    exchangeNames.every((id) => ids.has(id)),
    'Imbuements da Yana ausentes',
  )
}

async function fetchFile(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(20_000) })
  check(response.ok, 'HTTP ' + response.status + ' ao baixar ' + url)
  return Buffer.from(await response.arrayBuffer())
}

function spriteExtension(bytes) {
  if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png'
  if (/^GIF8[79]a$/.test(bytes.subarray(0, 6).toString())) return 'gif'
  if (
    bytes.subarray(0, 4).toString() === 'RIFF' &&
    bytes.subarray(8, 12).toString() === 'WEBP'
  )
    return 'webp'
  throw new Error('Arquivo de sprite inválido')
}

export async function publish(catalog, output, spriteOutput, loadSprite) {
  validate(catalog)
  const urls = [
    ...new Set([
      catalog.token,
      ...catalog.entries.flatMap((entry) => [
        entry.sprite,
        ...entry.items.map((item) => item.sprite),
      ]),
    ]),
  ]
  const assets = new Map()
  for (let index = 0; index < urls.length; index += 6) {
    await Promise.all(
      urls.slice(index, index + 6).map(async (url) => {
        const bytes = await loadSprite(url)
        const hash = createHash('sha256')
          .update(bytes)
          .digest('hex')
          .slice(0, 24)
        assets.set(url, {
          filename: hash + '.' + spriteExtension(bytes),
          bytes,
        })
      }),
    )
  }
  await mkdir(spriteOutput, { recursive: true })
  for (const { filename, bytes } of assets.values()) {
    await writeFile(join(spriteOutput, filename), bytes, { flag: 'wx' }).catch(
      (error) => {
        if (error.code !== 'EEXIST') throw error
      },
    )
  }
  const spritePath = (url) => 'sprites/' + assets.get(url).filename
  const result = {
    ...catalog,
    token: spritePath(catalog.token),
    entries: catalog.entries
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((entry) => ({
        ...entry,
        sprite: spritePath(entry.sprite),
        items: entry.items.map((item) => ({
          ...item,
          sprite: spritePath(item.sprite),
        })),
      })),
  }
  await mkdir(join(output, '..'), { recursive: true })
  const temporary = output + '.' + process.pid + '.tmp'
  try {
    await writeFile(temporary, JSON.stringify(result, null, 2) + '\n')
    await rename(temporary, output)
  } finally {
    await rm(temporary, { force: true })
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      'html-dir': { type: 'string' },
      'seed-tibiagg': { type: 'boolean' },
    },
  })
  const directory = values['html-dir']
  check(
    !directory || !values['seed-tibiagg'],
    'Escolha apenas um modo de importação',
  )
  const pages = ['Imbuements', 'Yana', 'Gold_Token']
  const catalog = values['seed-tibiagg']
    ? parseTibiaGG(
        ...(await Promise.all(
          [alternate, alternateToken].map(async (url) =>
            (await fetchFile(url)).toString(),
          ),
        )),
      )
    : parseWiki(
        ...(await Promise.all(
          pages.map(async (page) =>
            directory
              ? readFile(join(directory, page + '.html'), 'utf8')
              : (await fetchFile(new URL(page, wiki))).toString(),
          ),
        )),
      )
  await publish(
    catalog,
    fileURLToPath(new URL('../src/data/imbuements.json', import.meta.url)),
    fileURLToPath(new URL('../public/sprites/', import.meta.url)),
    directory
      ? (url) =>
          readFile(
            join(
              directory,
              'sprites',
              basename(decodeURIComponent(new URL(url).pathname)),
            ),
          )
      : fetchFile,
  )
  console.log(
    'Catálogo atualizado com ' + catalog.entries.length + ' imbuements.',
  )
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
