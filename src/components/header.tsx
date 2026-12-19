import { ThemeToggle } from './theme-toggle'
import Logo from '@/assets/imbuements-calculadora-flat.svg?react'

export const Header = () => {
  return (
    <header className="flex items-center gap-3">
      <Logo className="size-8" />
      <div className="w-full">
        <div className="flex items-center justify-between gap-3">
          <h1>Calculadora de Imbuements</h1>
          <ThemeToggle />
        </div>
        <p className="text-muted-foreground text-sm">
          Compare custos, encontre a melhor combinação e gere a sua lista de
          compras
        </p>
      </div>
    </header>
  )
}
