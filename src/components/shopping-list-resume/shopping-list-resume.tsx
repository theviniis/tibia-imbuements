import GoldTokensIcon from '@/assets/imbuements-gold-tokens-flat.svg?react'
import UniqueIngredientsIcon from '@/assets/imbuements-ingredientes-unicos-flat.svg?react'
import TotalItemsIcon from '@/assets/imbuements-total-itens-flat.svg?react'
import TotalCostIcon from '@/assets/imbuements-custo-total-flat.svg?react'
import CombinationSummaryIcon from '@/assets/imbuements-resumo-combinacao-flat.svg?react'
import type { summarize } from '@/budget'
import { format, gold } from '@/lib/utils'
import { SummaryIcon } from '../imbuement-resume/table-cell'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
// import { ShippingListResumeBestCombination } from './best-combination'
import { ShoppingListResumeCardItem } from './shopping-list-resume-card-item'

export const ShoppingListResume = ({
  totals,
}: {
  totals: Pick<
    ReturnType<typeof summarize>,
    'best' | 'bestItems' | 'bestTokens' | 'provisional'
  >
}) => {
  const { best, bestItems, bestTokens, provisional } = totals
  const totalItems = bestItems?.reduce((sum, item) => sum + item.quantity, 0)
  // const combinationVariant =
  //   best === null ? 'destructive' : provisional ? 'warning' : 'best_combination'

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SummaryIcon
            size="small"
            icon={CombinationSummaryIcon}
            background={false}
          />
          <h2>Resumo da combinação</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {/* <ShippingListResumeBestCombination variant={combinationVariant} /> */}
        <div className="grid gap-3 md:grid-cols-2">
          <ShoppingListResumeCardItem>
            <ShoppingListResumeCardItem.Icon icon={GoldTokensIcon} />
            <ShoppingListResumeCardItem.Content>
              <ShoppingListResumeCardItem.Title>
                Total de Gold Tokens
              </ShoppingListResumeCardItem.Title>
              <ShoppingListResumeCardItem.Body>
                {bestTokens === null ? '—' : `${format.format(bestTokens)} GT`}
              </ShoppingListResumeCardItem.Body>
            </ShoppingListResumeCardItem.Content>
          </ShoppingListResumeCardItem>

          <ShoppingListResumeCardItem>
            <ShoppingListResumeCardItem.Icon icon={UniqueIngredientsIcon} />
            <ShoppingListResumeCardItem.Content>
              <ShoppingListResumeCardItem.Title>
                Ingredientes únicos
              </ShoppingListResumeCardItem.Title>
              <ShoppingListResumeCardItem.Body>
                {bestItems === null
                  ? '—'
                  : `${format.format(bestItems.length)} ${bestItems.length === 1 ? 'item' : 'itens'}`}
              </ShoppingListResumeCardItem.Body>
            </ShoppingListResumeCardItem.Content>
          </ShoppingListResumeCardItem>

          <ShoppingListResumeCardItem>
            <ShoppingListResumeCardItem.Icon icon={TotalItemsIcon} />
            <ShoppingListResumeCardItem.Content>
              <ShoppingListResumeCardItem.Title>
                Total de itens
              </ShoppingListResumeCardItem.Title>
              <ShoppingListResumeCardItem.Body>
                {totalItems === undefined
                  ? '—'
                  : `${format.format(totalItems)} un.`}
              </ShoppingListResumeCardItem.Body>
            </ShoppingListResumeCardItem.Content>
          </ShoppingListResumeCardItem>

          <ShoppingListResumeCardItem>
            <ShoppingListResumeCardItem.Icon icon={TotalCostIcon} />
            <ShoppingListResumeCardItem.Content>
              <ShoppingListResumeCardItem.Title>
                Custo total
              </ShoppingListResumeCardItem.Title>
              <ShoppingListResumeCardItem.Body
                variant={
                  best === null
                    ? 'default'
                    : provisional
                      ? 'warning'
                      : 'success'
                }
              >
                {best === null ? '—' : gold(best)}
              </ShoppingListResumeCardItem.Body>
            </ShoppingListResumeCardItem.Content>
          </ShoppingListResumeCardItem>
        </div>
      </CardContent>
    </Card>
  )
}
