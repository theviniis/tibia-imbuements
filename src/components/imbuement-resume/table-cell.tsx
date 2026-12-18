import { cn } from 'cn'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'

const Cell = (props: ComponentProps<'div'>) => <div {...props} />

const Label = ({ className, ...props }: ComponentProps<'dt'>) => {
  return <dt className={cn('text-sm font-medium', className)} {...props} />
}

const valueVariants = cva('text-xl font-semibold tabular-nums', {
  variants: {
    variant: {
      default: 'text-foreground',
      savings: 'text-emerald-800 dark:text-emerald-300',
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

export { Cell, Label, Value, Description }
