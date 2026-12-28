import { ThemeToggle } from './theme-toggle'
import Logo from '@/assets/imbuements-calculadora-flat.svg?react'

export const Header = () => {
  return (
    <header className="glass-surface border-border/50 bg-muted/20 shadow-foreground/5 border-b px-4 py-4 shadow-sm">
      <div className="mx-auto flex w-full max-w-384 items-center gap-3">
        <Logo className="size-8 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <h1>Calculadora de Imbuements</h1>
            <ThemeToggle />
          </div>
          <p className="text-muted-foreground text-sm">
            Compare custos, encontre a melhor combinação e gere a sua lista de
            compras
          </p>
        </div>
      </div>
    </header>
  )
}
