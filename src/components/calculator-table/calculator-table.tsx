import { useId, useRef, useState } from 'react'
import ChevronDownIcon from '@hugeicons/core-free-icons/ChevronDownIcon'
import ChevronUpIcon from '@hugeicons/core-free-icons/ChevronUpIcon'
import ChevronsLeftRightIcon from '@hugeicons/core-free-icons/ChevronsLeftRightIcon'
import { HugeiconsIcon } from '@hugeicons/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { strategies, type QuoteRow, type summarize } from '@/budget'
import { useBudgetStore } from '@/budget-store'
import { exceededImbuementLimits, remainingQuantity } from '@/imbuement-limits'
import { CalculatorTableFooter } from './calculator-table-footer'
import { CalculatorTableRow } from './calculator-table-row'
import { ConfirmRemovalDialog } from './confirm-removal-dialog'
import BalanceIcon from '@/assets/imbuements-comparacao-custos-flat.svg?react'
import { SummaryIcon } from '../imbuement-resume/table-cell'

const ordersPerPage = 8
const undoDuration = 8000

const sortableColumns = [
  {
    id: 'quantity',
    label: 'Quantidade',
    className: 'text-center',
    value: (row: QuoteRow) => row.quantity,
  },
  {
    id: 'imbuement',
    label: 'Imbuement',
    className: 'w-1/5',
    value: (row: QuoteRow) => row.entry?.name ?? row.id,
  },
  ...strategies.map((strategy) => ({
    id: strategy,
    label: strategy ? `${strategy} GT` : 'Itens (gp)',
    className: 'text-center',
    value: (row: QuoteRow) => {
      const cost = row.quotes.find((quote) => quote.strategy === strategy)?.cost
      return cost?.status === 'ready' ? cost.amount : null
    },
  })),
  {
    id: 'cheapest',
    label: 'Melhor combinação',
    className: 'text-right',
    value: (row: QuoteRow) => row.cheapest,
  },
] as const

type Sort = {
  column: (typeof sortableColumns)[number]['id']
  direction: 'ascending' | 'descending'
}

type RemovalTarget = Pick<QuoteRow, 'id' | 'tier'> & { name: string }

const nameCollator = new Intl.Collator('pt-BR', { sensitivity: 'base' })

export function CalculatorTable({
  rows,
  totals,
}: {
  rows: QuoteRow[]
  totals: ReturnType<typeof summarize>
}) {
  const titleId = useId()
  const [page, setPage] = useState(0)
  const [sort, setSort] = useState<Sort | null>(null)
  const [pendingRemoval, setPendingRemoval] = useState<RemovalTarget | null>(
    null,
  )
  const removalTrigger = useRef<HTMLButtonElement>(null)
  const tableContainer = useRef<HTMLDivElement>(null)
  const changeOrder = useBudgetStore((state) => state.changeOrder)
  const removeOrder = useBudgetStore((state) => state.removeOrder)
  const restoreOrder = useBudgetStore((state) => state.restoreOrder)
  const pageCount = Math.max(1, Math.ceil(rows.length / ordersPerPage))
  const currentPage = Math.min(page, pageCount - 1)

  if (page !== currentPage) setPage(currentPage)

  const sortValue = sortableColumns.find(({ id }) => id === sort?.column)?.value
  const orderedRows =
    sort && sortValue
      ? rows.toSorted((first, second) => {
          const a = sortValue(first)
          const b = sortValue(second)
          if (a === null) return b === null ? 0 : 1
          if (b === null) return -1

          const comparison =
            typeof a === 'number' && typeof b === 'number'
              ? a - b
              : nameCollator.compare(String(a), String(b))
          return sort.direction === 'ascending' ? comparison : -comparison
        })
      : rows
  const visibleRows = orderedRows.slice(
    currentPage * ordersPerPage,
    (currentPage + 1) * ordersPerPage,
  )
  const hasTokenOption = rows.some(({ quotes }) =>
    quotes.some(
      ({ strategy, cost }) => strategy !== 0 && cost.status !== 'unavailable',
    ),
  )
  const exceeded = exceededImbuementLimits(rows)

  function confirmRemoval() {
    if (!pendingRemoval) return
    const removed = removeOrder(pendingRemoval)
    removalTrigger.current = null
    setPendingRemoval(null)
    if (!removed) return

    const toastId: string | number = toast('Imbuement excluído', {
      description: `${pendingRemoval.name} ${pendingRemoval.tier}`,
      duration: undoDuration,
      action: (
        <Button
          type="button"
          size="sm"
          className="ml-auto"
          aria-label={`Reverter exclusão de ${pendingRemoval.name} ${pendingRemoval.tier}`}
          onClick={() => {
            toast.dismiss(toastId)
            if (!restoreOrder(removed)) {
              toast.warning(
                'A reversão não foi aplicada porque o nível já existe ou o limite foi atingido.',
              )
            }
          }}
        >
          Reverter
        </Button>
      ),
    })
  }

  return (
    <Card role="region" aria-labelledby={titleId} className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SummaryIcon size="small" icon={BalanceIcon} background={false} />
          <h2 id={titleId}>Comparação de custos</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-2">
        {exceeded.length > 0 && (
          <p role="alert" className="text-destructive text-sm">
            Há imbuements acima do limite de quantidade. Reduza as quantidades
            ou remova linhas para corrigir o orçamento.
          </p>
        )}
        {rows.length > 0 && (
          <p className="text-muted-foreground text-xs min-[52rem]:hidden">
            Deslize a tabela para ver todas as opções de custo.
          </p>
        )}
        <Table
          className="min-w-[48rem] [&_td]:px-3 [&_td]:py-3 [&_th]:px-3"
          containerProps={{
            ref: tableContainer,
            className: 'border-input rounded-lg border',
            tabIndex: 0,
            role: 'region',
            'aria-label': 'Opções de custo',
          }}
        >
          <TableHeader className="bg-muted/50">
            <TableRow>
              {sortableColumns.map(({ id, label, className }) => {
                const direction =
                  sort?.column === id ? sort.direction : undefined

                return (
                  <TableHead
                    key={id}
                    scope="col"
                    className={className}
                    aria-sort={direction}
                  >
                    <button
                      type="button"
                      className="hover:text-primary focus-visible:ring-ring inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-sm focus-visible:ring-2 focus-visible:outline-none"
                      onClick={() => {
                        setSort({
                          column: id,
                          direction:
                            direction === 'ascending'
                              ? 'descending'
                              : 'ascending',
                        })
                        setPage(0)
                      }}
                    >
                      {label}
                      <HugeiconsIcon
                        aria-hidden="true"
                        size={16}
                        className={
                          direction
                            ? 'shrink-0'
                            : 'text-muted-foreground shrink-0 rotate-90'
                        }
                        icon={
                          direction === 'ascending'
                            ? ChevronUpIcon
                            : direction === 'descending'
                              ? ChevronDownIcon
                              : ChevronsLeftRightIcon
                        }
                      />
                    </button>
                  </TableHead>
                )
              })}
              <TableHead scope="col" className="text-center">
                Ações
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.map((row, index) => (
              <CalculatorTableRow
                key={`${row.id}:${row.tier}`}
                row={row}
                previousWinners={visibleRows[index - 1]?.winners}
                nextWinners={visibleRows[index + 1]?.winners}
                maxQuantity={remainingQuantity(rows, row.id, row.tier)}
                onQuantityChange={(quantity) => {
                  const error = changeOrder(row, quantity)
                  if (error) toast.warning(error)
                }}
                onRemove={(trigger) => {
                  removalTrigger.current = trigger
                  setPendingRemoval({
                    id: row.id,
                    tier: row.tier,
                    name: row.entry?.name ?? row.id,
                  })
                }}
              />
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={strategies.length + 4}
                  className="text-muted-foreground whitespace-normal"
                >
                  Adicione um imbuement para comparar os custos.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          {rows.length > 0 && (
            <CalculatorTableFooter
              totals={totals}
              hasTokenOption={hasTokenOption}
            />
          )}
        </Table>
        {pageCount > 1 && (
          <nav
            aria-label="Páginas da comparação"
            className="flex flex-wrap items-center justify-end gap-2"
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={currentPage === 0}
              onClick={() => setPage(currentPage - 1)}
            >
              Anterior
            </Button>
            <span aria-live="polite" className="text-muted-foreground text-xs">
              Página {currentPage + 1} de {pageCount}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={currentPage + 1 === pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              Próxima
            </Button>
          </nav>
        )}
      </CardContent>
      <ConfirmRemovalDialog
        name={
          pendingRemoval
            ? `${pendingRemoval.name} ${pendingRemoval.tier}`
            : null
        }
        onCancel={() => setPendingRemoval(null)}
        onConfirm={confirmRemoval}
        finalFocus={() =>
          removalTrigger.current?.isConnected
            ? removalTrigger.current
            : tableContainer.current
        }
      />
    </Card>
  )
}
