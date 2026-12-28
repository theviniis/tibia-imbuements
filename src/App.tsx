import { ThemeProvider } from '@/components/theme-provider'
import { useMemo } from 'react'
import { ImbuementResume } from '@/components/imbuement-resume/imbuement-resume'
import { ShoppingList } from '@/components/shopping-list/shopping-list'
import { CalculatorTable } from '@/components/calculator-table/calculator-table'
import { IngredientPrices } from '@/components/ingredient-prices/ingredient-prices'
import catalog from './data/imbuements.json'
import {
  ingredientsByImbuement,
  quoteOrder,
  summarize,
  totalApplicationFee,
  type Imbuement,
} from './budget'
import { Header } from './components/header'
import { ImbuementSettings } from './components/imbuement-calculator/imbuement-settings'
import { useBudgetStore } from './budget-store'
import { TooltipProvider } from './components/ui/tooltip'
import { Toaster } from './components/ui/sonner'

const entries = new Map<string, Imbuement>(
  catalog.entries.map((entry) => [entry.id, entry]),
)

export default function App() {
  const budget = useBudgetStore((state) => state.budget)
  const rows = useMemo(
    () =>
      budget.orders.map((order) =>
        quoteOrder(order, entries.get(order.id), budget),
      ),
    [budget],
  )
  const ingredientGroups = ingredientsByImbuement(rows)
  const totals = useMemo(() => summarize(rows), [rows])
  const applicationFee = totalApplicationFee(budget.orders)

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <TooltipProvider>
        <Header />
        <main className="min-h-dvh px-4 py-3 sm:py-6">
          <div className="mx-auto flex max-w-384 flex-col gap-3 sm:gap-4">
            <div
              className={
                ingredientGroups.length
                  ? 'grid items-start gap-3 sm:gap-4 xl:grid-cols-[minmax(0,1fr)_28rem]'
                  : 'grid min-w-0'
              }
            >
              <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
                <ImbuementSettings />
                {!!rows.length && (
                  <ImbuementResume
                    totals={totals}
                    applicationFee={applicationFee}
                  />
                )}
                <CalculatorTable rows={rows} totals={totals} />
              </div>
              <aside className="grid gap-3 xl:sticky xl:top-3 xl:max-h-[calc(100dvh-1.5rem)] xl:[scrollbar-width:none] xl:overflow-y-auto xl:overscroll-y-contain xl:[&::-webkit-scrollbar]:hidden">
                {!!ingredientGroups.length && (
                  <IngredientPrices groups={ingredientGroups} />
                )}
                {!!rows.length && <ShoppingList totals={totals} />}
              </aside>
            </div>
          </div>
        </main>
        <Toaster
          expand
          visibleToasts={Number.POSITIVE_INFINITY}
          containerAriaLabel="Notificações"
        />
      </TooltipProvider>
    </ThemeProvider>
  )
}
