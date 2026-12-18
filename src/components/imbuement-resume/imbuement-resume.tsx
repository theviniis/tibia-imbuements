import type { summarize } from '@/budget'
import { gold } from '@/lib/utils'
import catalog from '@/data/imbuements.json'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Cell, Description, Label, Value } from './table-cell'
import imbuementResume from '@/assets/resume.png'
import { ClipboardButton } from '../ui/clipboard-button'

export function ImbuementResume({
  totals,
  applicationFee,
}: {
  totals: ReturnType<typeof summarize>
  applicationFee: number
}) {
  const direct = totals.amounts[0]
  const best = totals.best
  const savings = best === null || direct === null ? null : direct - best

  return (
    <Card role="region" aria-labelledby="cost-summary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <img
            src={imbuementResume}
            alt=""
            width={120}
            height={120}
            decoding="async"
            className="block h-auto w-full max-w-8 object-cover"
          />
          <h2 id="cost-summary">Resumo de custos</h2>
        </CardTitle>
        {totals.provisional && best !== null && (
          <p className="text-muted-foreground text-xs">
            Provisório enquanto faltam preços
          </p>
        )}
      </CardHeader>
      <CardContent>
        <dl className="divide-border grid divide-y *:py-2 *:first:pt-0 *:last:pb-0 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:*:px-4 sm:*:py-0 sm:*:first:pl-0 sm:*:last:pr-0">
          <Cell>
            <Label>Melhor custo total</Label>
            <Value>{best === null ? 'Incompleto' : gold(best)}</Value>
          </Cell>
          <Cell>
            <Label>Economia estimada</Label>
            <Value variant="savings">
              {savings === null ? 'Indisponível' : gold(savings)}
            </Value>
            <Description>
              Em relação à compra de todos os ingredientes sem GT
            </Description>
          </Cell>
          <Cell>
            <Label>Custo por hora</Label>
            <Value>
              {best === null
                ? 'Incompleto'
                : gold(best / catalog.durationHours) + '/h'}
            </Value>
          </Cell>
        </dl>
        <div className="border-border mt-3 flex flex-col gap-1.5 border-t pt-3">
          <h3 id="cost-with-fee">Taxa de aplicação (100%)</h3>
          <div
            role="group"
            aria-labelledby="cost-with-fee"
            className="border-input bg-input dark:bg-input/30 dark:disabled:bg-input/80 disabled:bg-input/50 flex w-full max-w-xs items-center justify-between gap-2 rounded-lg border py-1 pr-1 pl-2.5 text-base md:text-sm"
          >
            <div className="flex w-full items-center justify-between gap-3">
              <span className="tabular-nums">{gold(applicationFee)}</span>
              <ClipboardButton onCopy={() => applicationFee.toString()} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
