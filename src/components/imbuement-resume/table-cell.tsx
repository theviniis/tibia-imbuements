import { cn } from 'cn'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, ComponentType } from 'react'

const summaryIconVariants = cva('block shrink-0', {
  variants: {
    size: {
      default: 'size-16',
      medium: 'size-12',
      small: 'size-6',
    },
    background: {
      true: '[--imbuement-icon-background:var(--secondary)] [--imbuement-icon-border:var(--background)]',
      false:
        '[--imbuement-icon-background:transparent] [--imbuement-icon-border:none]',
    },
  },
  defaultVariants: {
    size: 'default',
    background: true,
  },
})

function SummaryIcon({
  icon: Icon,
  size,
  background,
  className,
}: {
  icon: ComponentType<ComponentProps<'svg'>>
  className?: string
} & VariantProps<typeof summaryIconVariants>) {
  return (
    <Icon
      aria-hidden="true"
      focusable="false"
      className={cn(summaryIconVariants({ size, background }), className)}
    />
  )
}

const Cell = ({ className, ...props }: ComponentProps<'div'>) => (
  <div className={cn('flex items-start gap-2', className)} {...props} />
)

const Label = ({ className, ...props }: ComponentProps<'dt'>) => {
  return <dt className={cn('text-sm font-medium', className)} {...props} />
}

const valueVariants = cva('text-xl font-semibold tabular-nums', {
  variants: {
    variant: {
      default: 'text-foreground',
      savings: 'text-success',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

const Value = ({
  className,
  variant,
  ...props
}: ComponentProps<'dd'> & VariantProps<typeof valueVariants>) => (
  <dd className={cn(valueVariants({ variant }), className)} {...props} />
)

const Description = ({ className, ...props }: ComponentProps<'dd'>) => {
  return (
    <dd className={cn('text-muted-foreground text-sm', className)} {...props} />
  )
}

export { Cell, Label, Value, Description, SummaryIcon }
