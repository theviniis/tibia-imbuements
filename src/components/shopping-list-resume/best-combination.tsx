import {
  Alert02Icon,
  CancelCircleIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'

const combinationVariants = cva(
  'text-foreground flex w-full items-center gap-3 rounded-xl border border-(--combination-accent)/25 bg-(--combination-accent)/10 px-4 py-2 text-sm font-semibold',
  {
    variants: {
      variant: {
        best_combination: '[--combination-accent:var(--success)]',
        warning: '[--combination-accent:var(--warning)]',
        destructive: '[--combination-accent:var(--destructive)]',
      },
    },
    defaultVariants: { variant: 'best_combination' },
  },
)

const variantContent = {
  best_combination: {
    icon: Tick02Icon,
    label: 'Melhor combinação selecionada',
  },
  warning: { icon: Alert02Icon, label: 'Revise a combinação selecionada' },
  destructive: {
    icon: CancelCircleIcon,
    label: 'Melhor combinação indisponível',
  },
}

export const ShippingListResumeBestCombination = ({
  className,
  variant = 'best_combination',
}: {
  className?: string
  variant?: NonNullable<VariantProps<typeof combinationVariants>['variant']>
}) => {
  const { icon, label } = variantContent[variant]

  return (
    <span className={cn(combinationVariants({ variant }), className)}>
      <span
        aria-hidden="true"
        className="text-background grid size-6 shrink-0 place-items-center rounded-full bg-(--combination-accent)"
      >
        <HugeiconsIcon icon={icon} size={14} strokeWidth={2.5} />
      </span>
      {label}
    </span>
  )
}
