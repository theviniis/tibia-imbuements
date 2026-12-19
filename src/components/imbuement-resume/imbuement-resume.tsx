import type { summarize } from '@/budget'
import { gold } from '@/lib/utils'
import catalog from '@/data/imbuements.json'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Cell, Label, SummaryIcon, Value } from './table-cell'
import { ClipboardButton } from '../ui/clipboard-button'
import ResumeIcon from '@/assets/imbuements-resumo-flat.svg?react'
import CoinsIcon from '@/assets/imbuements-moedas-flat.svg?react'
import TicketIcon from '@/assets/imbuements-etiqueta-flat.svg?react'
import HourIcon from '@/assets/imbuements-relogio-flat.svg?react'
import { HugeiconsIcon } from '@hugeicons/react'
import { InfoIcon } from '@hugeicons/core-free-icons'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'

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
          <SummaryIcon size="small" icon={ResumeIcon} background={false} />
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
            <SummaryIcon size="medium" icon={CoinsIcon} />
            <div>
              <Label>Melhor custo total</Label>
              <Value>{best === null ? 'Incompleto' : gold(best)}</Value>
            </div>
          </Cell>
          <Cell>
            <SummaryIcon size="medium" icon={TicketIcon} />
            <div>
              <Label className="flex items-center gap-2">
                Economia estimada
                <Tooltip>
                  <TooltipTrigger>
                    <HugeiconsIcon icon={InfoIcon} size={13} />
                  </TooltipTrigger>
                  <TooltipContent>
                    Em relação à compra de todos os ingredientes sem GT
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Value variant={savings === null ? 'default' : 'savings'}>
                {savings === null ? 'Indisponível' : gold(savings)}
              </Value>
            </div>
          </Cell>
          <Cell>
            <SummaryIcon size="medium" icon={HourIcon} />
            <div>
              <Label>Custo por hora</Label>
              <Value>
                {best === null
                  ? 'Incompleto'
                  : gold(best / catalog.durationHours) + '/h'}
              </Value>
            </div>
          </Cell>
        </dl>
        <div className="border-border mt-3 flex flex-col gap-1.5 border-t pt-3">
          <h3 id="cost-with-fee">Taxa de aplicação (100%)</h3>
          <div
            role="group"
            aria-labelledby="cost-with-fee"
            className="glass-surface border-border/50 bg-muted/20 flex w-full max-w-xs items-center justify-between gap-2 rounded-lg border py-1 pr-1 pl-2.5 text-base md:text-sm"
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
