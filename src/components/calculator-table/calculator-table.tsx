import { useId, useState } from 'react'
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
import { CalculatorTableFooter } from './calculator-table-footer'
import { CalculatorTableRow } from './calculator-table-row'
import balanceIcon from '@/assets/balance.png'

const ordersPerPage = 8

export function CalculatorTable({
  rows,
  totals,
}: {
  rows: QuoteRow[]
  totals: ReturnType<typeof summarize>
}) {
  const titleId = useId()
  const [page, setPage] = useState(0)
  const changeOrder = useBudgetStore((state) => state.changeOrder)
  const pageCount = Math.max(1, Math.ceil(rows.length / ordersPerPage))
  const currentPage = Math.min(page, pageCount - 1)

  if (page !== currentPage) setPage(currentPage)

  const visibleRows = rows.slice(
    currentPage * ordersPerPage,
    (currentPage + 1) * ordersPerPage,
  )
  const hasTokenOption = rows.some(({ quotes }) =>
    quotes.some(
      ({ strategy, cost }) => strategy !== 0 && cost.status !== 'unavailable',
    ),
  )

  return (
    <Card role="region" aria-labelledby={titleId} className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <img
            src={balanceIcon}
            alt="Descrição da imagem"
            width={120}
            height={120}
            decoding="async"
            className="block h-auto w-full max-w-8 object-cover"
          />
          <h2 id={titleId}>Comparação de custos</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex min-w-0 flex-col gap-2">
        {rows.length > 0 && (
          <p className="text-muted-foreground text-xs min-[52rem]:hidden">
            Deslize a tabela para ver todas as opções de custo.
          </p>
        )}
        <Table
          className="min-w-[48rem] [&_td]:px-3 [&_td]:py-3 [&_th]:px-3"
          containerProps={{
            className: 'border-input rounded-lg border',
            tabIndex: 0,
            role: 'region',
            'aria-label': 'Opções de custo',
          }}
        >
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead scope="col" className="text-center">
                Quantidade
              </TableHead>
              <TableHead scope="col" className="w-1/5">
                Imbuement
              </TableHead>
              {strategies.map((strategy) => (
                <TableHead key={strategy} scope="col" className="text-center">
                  {strategy ? `${strategy} GT` : 'Itens (gp)'}
                </TableHead>
              ))}
              <TableHead scope="col" className="text-right">
                Melhor combinação
              </TableHead>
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
                onQuantityChange={(quantity) => changeOrder(row, quantity)}
                onRemove={() => changeOrder(row, null)}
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
    </Card>
  )
}
