import { useId } from 'react'
import type { summarize } from '@/budget'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ClipboardButton } from '@/components/ui/clipboard-button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import catalog from '@/data/imbuements.json'
import { format, sprite } from '@/lib/utils'
import listIcon from '@/assets/list.png'

type ShoppingItem = NonNullable<
  ReturnType<typeof summarize>['bestItems']
>[number]

function ShoppingListRow({ item }: { item: ShoppingItem }) {
  const copyLabel = `Copiar nome de ${item.name}`

  return (
    <TableRow>
      <TableHead scope="row" className="whitespace-normal">
        <div className="flex items-center gap-2">
          <img
            src={sprite(item.sprite)}
            alt=""
            width={32}
            height={32}
            className="shrink-0"
          />
          <span className="wrap-anywhere">{item.name}</span>
          <ClipboardButton
            type="button"
            aria-label={copyLabel}
            title={copyLabel}
            onCopy={() => item.name}
          />
        </div>
      </TableHead>
      <TableCell className="text-right tabular-nums">
        {format.format(item.quantity)}
        {item.id === 'gold-token' && ' GT'}
      </TableCell>
    </TableRow>
  )
}

export function ShoppingList({
  totals,
}: {
  totals: Pick<
    ReturnType<typeof summarize>,
    'bestItems' | 'bestTokens' | 'provisional'
  >
}) {
  const titleId = useId()
  const { bestItems, bestTokens, provisional } = totals
  const items =
    bestItems === null || bestTokens === null
      ? null
      : [
          {
            id: 'gold-token',
            name: 'Gold Token',
            sprite: catalog.token,
            quantity: bestTokens,
          },
          ...bestItems,
        ]

  return (
    <Card role="region" aria-labelledby={titleId} className="min-w-0">
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2">
          <img
            src={listIcon}
            alt="Descrição da imagem"
            width={120}
            height={120}
            decoding="async"
            className="block h-auto w-full max-w-8 object-cover"
          />
          <h2 id={titleId}>Lista de compras da melhor combinação</h2>
        </CardTitle>
        {items && (
          <ClipboardButton
            type="button"
            size="sm"
            onCopy={() =>
              items
                .map(({ name, quantity }) => `${quantity} × ${name}`)
                .join('\n')
            }
          >
            Copiar lista
          </ClipboardButton>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {items === null ? (
          <p className="text-muted-foreground">
            Lista incompleta. Há pedidos sem custo calculado.
          </p>
        ) : (
          <>
            {provisional && (
              <p className="text-muted-foreground">
                Lista provisória enquanto faltam preços.
              </p>
            )}
            <Table
              aria-labelledby={titleId}
              containerProps={{ className: 'border-input rounded-lg border' }}
            >
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Item</TableHead>
                  <TableHead scope="col" className="text-right">
                    Quantidade
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <ShoppingListRow key={item.id} item={item} />
                ))}
              </TableBody>
            </Table>
          </>
        )}
      </CardContent>
    </Card>
  )
}
