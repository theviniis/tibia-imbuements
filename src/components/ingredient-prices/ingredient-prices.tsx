import { useId, useState } from 'react'
import { useBudgetStore } from '@/budget-store'
import type { ingredientsByImbuement } from '@/budget'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ClipboardButton } from '@/components/ui/clipboard-button'
import { Input } from '@/components/ui/input'
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
} from '@/components/ui/number-field'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useDebounce } from '@/hooks/use-debounce'
import { format, sprite } from '@/lib/utils'
import priceIcon from '@/assets/price.png'

type IngredientGroups = ReturnType<typeof ingredientsByImbuement>
type Ingredient = IngredientGroups[number]['items'][number]

const maxPrice = 999_999_999_999

function isValidPrice(price: number | null) {
  return (
    price === null ||
    (Number.isSafeInteger(price) && price >= 0 && price <= maxPrice)
  )
}

function IngredientPriceRow({ item }: { item: Ingredient }) {
  const price = useBudgetStore((state) => state.budget.prices[item.id] ?? null)
  const setPrice = useBudgetStore((state) => state.setIngredientPrice)
  const { debounce, flush } = useDebounce()
  const [draftPrice, setDraftPrice] = useState<number | null>()
  const [resetCount, setResetCount] = useState(0)
  const copyLabel = `Copiar nome de ${item.name}`

  return (
    <TableRow>
      <TableHead scope="row" className="whitespace-normal">
        <div className="flex items-center gap-2">
          <img
            src={sprite(item.sprite)}
            alt=""
            width={24}
            height={24}
            className="shrink-0"
          />
          <div className="min-w-0 wrap-anywhere">
            <div>{item.name}</div>
            <div className="text-muted-foreground text-xs">
              {format.format(item.quantity)} un.
            </div>
          </div>
          <ClipboardButton
            type="button"
            aria-label={copyLabel}
            title={copyLabel}
            onCopy={() => item.name}
          />
        </div>
      </TableHead>
      <TableCell className="w-29">
        <NumberField
          key={resetCount}
          min={0}
          max={maxPrice}
          locale="pt-BR"
          format={{ useGrouping: 'always' }}
          inputMode="numeric"
          allowOutOfRange
          value={draftPrice === undefined ? price : draftPrice}
          onValueChange={(value) => {
            if (!isValidPrice(value)) return
            setDraftPrice(value)
            debounce(() => {
              const savedPrice =
                useBudgetStore.getState().budget.prices[item.id] ?? null
              if (value !== savedPrice) setPrice(item.id, value)
              setDraftPrice(undefined)
            })
          }}
          onValueCommitted={(value) => {
            flush()
            if (!isValidPrice(value)) setResetCount((count) => count + 1)
          }}
        >
          <NumberFieldGroup>
            <NumberFieldInput
              aria-label={`Preço unitário de ${item.name}`}
              placeholder="gp"
            />
          </NumberFieldGroup>
        </NumberField>
      </TableCell>
    </TableRow>
  )
}

function IngredientPriceGroup({ entry, items }: IngredientGroups[number]) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="min-w-0">
      <Table
        aria-labelledby={titleId}
        containerProps={{ className: 'border-input rounded-lg border' }}
      >
        <TableCaption className="bg-muted/50 text-foreground mt-0 caption-top border-b p-2 text-left">
          <h3 id={titleId} className="flex items-center gap-2 font-medium">
            <img src={sprite(entry.sprite)} alt="" width={24} height={24} />
            {entry.name}
          </h3>
        </TableCaption>
        <TableHeader className="sr-only">
          <TableRow>
            <TableHead scope="col">Ingrediente</TableHead>
            <TableHead scope="col">Preço unitário</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <IngredientPriceRow key={item.id} item={item} />
          ))}
        </TableBody>
      </Table>
    </section>
  )
}

export function IngredientPrices({ groups }: { groups: IngredientGroups }) {
  const titleId = useId()
  const [query, setQuery] = useState('')
  const [term, setTerm] = useState('')
  const { debounce } = useDebounce()
  const filteredGroups = groups
    .map(({ entry, items }) => ({
      entry,
      items: items.filter(({ name }) => name.toLowerCase().includes(term)),
    }))
    .filter(({ items }) => items.length > 0)

  return (
    <aside aria-labelledby={titleId} className="min-w-0 xl:sticky xl:top-6">
      <Card className="xl:max-h-[calc(100dvh-3rem)]">
        <CardHeader className="shrink-0">
          <CardTitle className="flex items-center gap-2">
            <img
              src={priceIcon}
              alt="Descrição da imagem"
              width={120}
              height={120}
              decoding="async"
              className="block h-auto w-full max-w-8 object-cover"
            />
            <h2 id={titleId}>Preços dos ingredientes</h2>
          </CardTitle>
          <Input
            type="search"
            aria-label="Buscar ingrediente"
            placeholder="Buscar ingrediente"
            value={query}
            onChange={(event) => {
              const value = event.currentTarget.value
              setQuery(value)
              debounce(() => setTerm(value.trim().toLowerCase()))
            }}
          />
        </CardHeader>
        <CardContent
          className="flex min-h-0 flex-col gap-3 xl:overflow-y-auto"
          role="region"
          aria-label="Lista de ingredientes"
          tabIndex={0}
        >
          {filteredGroups.length === 0 && (
            <p role="status" className="text-muted-foreground">
              Nenhum ingrediente encontrado.
            </p>
          )}
          {filteredGroups.map((group) => (
            <IngredientPriceGroup key={group.entry.id} {...group} />
          ))}
        </CardContent>
      </Card>
    </aside>
  )
}
