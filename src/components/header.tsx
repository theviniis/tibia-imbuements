import { ThemeToggle } from './theme-toggle'
import logo from '@/assets/logo.png'

export const Header = () => {
  return (
    <header className="flex items-center gap-3">
      <img
        src={logo}
        alt="Descrição da imagem"
        width={120}
        height={120}
        decoding="async"
        className="block h-auto w-full max-w-12 object-cover"
      />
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
