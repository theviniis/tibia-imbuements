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
import { ShoppingListResume } from './components/shopping-list-resume/shopping-list-resume'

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
        <main className="min-h-dvh px-4 py-3 sm:py-6">
          <div className="mx-auto flex max-w-384 flex-col gap-3 sm:gap-4">
            <Header />
            <ImbuementSettings />
            {!!rows.length && (
              <ImbuementResume
                totals={totals}
                applicationFee={applicationFee}
              />
            )}
            <div
              className={
                ingredientGroups.length
                  ? 'grid items-start gap-3 sm:gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]'
                  : 'grid min-w-0'
              }
            >
              <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
                <CalculatorTable rows={rows} totals={totals} />
                {!!rows.length && (
                  <div className="grid items-stretch gap-3 md:grid-cols-[1fr_max-content]">
                    <ShoppingListResume totals={totals} />
                    <ShoppingList totals={totals} />
                  </div>
                )}
              </div>
              {!!ingredientGroups.length && (
                <IngredientPrices groups={ingredientGroups} />
              )}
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
