import { useId, useState } from 'react'
import Delete02Icon from '@hugeicons/core-free-icons/Delete02Icon'
import { HugeiconsIcon } from '@hugeicons/react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/ui/number-field'
import { TableCell, TableRow } from '@/components/ui/table'
import { tiers, type QuoteRow } from '@/budget'
import { maxOrderQuantity } from '@/budget-store'
import { gold, sprite } from '@/lib/utils'
import { CostCell } from './cost-cell'

function isValidQuantity(quantity: number | null): quantity is number {
  return (
    quantity !== null &&
    Number.isInteger(quantity) &&
    quantity >= 1 &&
    quantity <= maxOrderQuantity
  )
}

function OrderQuantity({
  itemLabel,
  value,
  onChange,
}: {
  itemLabel: string
  value: number
  onChange: (value: number) => void
}) {
  const id = useId()
  const [resetCount, setResetCount] = useState(0)

  return (
    <NumberField
      key={resetCount}
      id={id}
      className="mx-auto w-28"
      min={1}
      max={maxOrderQuantity}
      locale="en-US"
      value={value}
      allowOutOfRange
      onValueChange={(quantity) => {
        if (isValidQuantity(quantity) && quantity !== value) onChange(quantity)
      }}
      onValueCommitted={(quantity) => {
        if (!isValidQuantity(quantity)) setResetCount((count) => count + 1)
      }}
    >
      <NumberFieldGroup>
        <NumberFieldDecrement aria-label={`Diminuir quantidade de ${itemLabel}`} />
        <NumberFieldInput aria-label={`Quantidade de ${itemLabel}`} />
        <NumberFieldIncrement aria-label={`Aumentar quantidade de ${itemLabel}`} />
      </NumberFieldGroup>
    </NumberField>
  )
}

export function CalculatorTableRow({
  row,
  previousWinners,
  nextWinners,
  onQuantityChange,
  onRemove,
}: {
  row: QuoteRow
  previousWinners?: QuoteRow['winners']
  nextWinners?: QuoteRow['winners']
  onQuantityChange: (quantity: number) => void
  onRemove: (trigger: HTMLButtonElement) => void
}) {
  const name = row.entry?.name ?? row.id

  return (
    <TableRow>
      <TableCell>
        <OrderQuantity
          itemLabel={`${name} ${row.tier}`}
          value={row.quantity}
          onChange={onQuantityChange}
        />
      </TableCell>
      <TableCell className="whitespace-normal">
        <div
          className="flex items-center gap-2"
          title={row.entry?.effects[tiers.indexOf(row.tier)]}
        >
          {row.entry && (
            <img
              src={sprite(row.entry.sprite)}
              alt=""
              width={28}
              height={28}
              className="shrink-0"
            />
          )}
          <div className="wrap-anywhere">
            <div className="font-medium">{name}</div>
            <div className="text-muted-foreground text-xs">{row.tier}</div>
            {!row.entry && (
              <div className="text-muted-foreground text-xs">
                Indisponível no catálogo
              </div>
            )}
          </div>
        </div>
      </TableCell>
      {row.quotes.map(({ cost, strategy }) => {
        const winner = row.winners.includes(strategy)
        const description = row.provisional
          ? 'Menor conhecido'
          : row.winners.length > 1
            ? 'Empate'
            : 'Menor custo'

        return (
          <CostCell
            key={strategy}
            className="text-center"
            variant={winner ? 'best' : 'default'}
            joinsAbove={previousWinners?.includes(strategy)}
            joinsBelow={nextWinners?.includes(strategy)}
          >
            {cost.status === 'ready' ? (
              gold(cost.amount)
            ) : (
              <span className="text-muted-foreground">
                {cost.status === 'unavailable'
                  ? 'Indisponível'
                  : 'Preço pendente'}
              </span>
            )}
            {winner && (
              <div className="mt-1">
                <Badge variant="success">{description}</Badge>
              </div>
            )}
          </CostCell>
        )
      })}
      <CostCell variant={row.cheapest === null ? 'default' : 'bestText'}>
        {row.cheapest === null ? (
          'Incompleto'
        ) : (
          <>
            {gold(row.cheapest)}
            <div className="mt-1">
              <Badge variant="success">
                {row.winners
                  .map((strategy) => (strategy ? `${strategy} GT` : 'Itens'))
                  .join(' / ')}
              </Badge>
            </div>
          </>
        )}
      </CostCell>
      <TableCell className="text-center">
        <Button
          type="button"
          size="icon-sm"
          variant="destructive"
          aria-label={`Remover ${name} ${row.tier}`}
          aria-haspopup="dialog"
          title="Remover"
          onClick={(event) => onRemove(event.currentTarget)}
        >
          <HugeiconsIcon icon={Delete02Icon} aria-hidden="true" />
        </Button>
      </TableCell>
    </TableRow>
  )
}
