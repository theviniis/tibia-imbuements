import { Badge } from '@/components/ui/badge'
import {
  TableCell,
  TableFooter,
  TableHead,
  TableRow,
} from '@/components/ui/table'
import { strategies, type summarize } from '@/budget'
import catalog from '@/data/imbuements.json'
import { format, gold } from '@/lib/utils'
import { CostCell } from './cost-cell'

export function CalculatorTableFooter({
  totals,
  totalQuantity,
  hasTokenOption,
}: {
  totals: ReturnType<typeof summarize>
  totalQuantity: number
  hasTokenOption: boolean
}) {
  const lines = [
    { label: 'Total', divisor: 1, showTokens: false },
    { label: 'Total/h', divisor: catalog.durationHours, showTokens: false },
  ]

  return (
    <TableFooter>
      {lines.map(({ label, divisor, showTokens }, index) => (
        <TableRow
          key={label}
          className={index === 0 ? 'border-b-0 [&>*]:pb-0' : '[&>*]:pt-0'}
        >
          <TableHead colSpan={2} scope="row" className="h-auto py-2">
            {label}
            {index === 0 && (
              <span className="text-muted-foreground ml-2 tabular-nums">
                ({format.format(totalQuantity)}{' '}
                {totalQuantity === 1 ? 'imbuement' : 'imbuements'})
              </span>
            )}
          </TableHead>
          {strategies.map((strategy, index) => {
            const amount = totals.amounts[index]
            return (
              <CostCell key={strategy} className="text-center">
                {!hasTokenOption && strategy !== 0
                  ? 'Indisponível'
                  : amount === null
                    ? 'Incompleto'
                    : gold(amount / divisor)}
              </CostCell>
            )
          })}
          <CostCell
            variant={totals.best === null ? 'default' : 'best'}
            className={index === 0 ? 'before:bottom-0' : 'before:top-0'}
            joinsAbove={index > 0}
            joinsBelow={index < lines.length - 1}
          >
            {totals.best === null ? 'Incompleto' : gold(totals.best / divisor)}
            {showTokens && totals.bestTokens !== null && (
              <div className="mt-1">
                <Badge variant="success">
                  {format.format(totals.bestTokens)} GT
                </Badge>
              </div>
            )}
            {totals.provisional && totals.best !== null && (
              <div className="mt-1">
                <Badge variant="secondary">Provisório</Badge>
              </div>
            )}
          </CostCell>
          <TableCell />
        </TableRow>
      ))}
    </TableFooter>
  )
}
