import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { TableCell } from '@/components/ui/table'

const bestCostText = 'font-semibold text-success'

const costCellVariants = cva('text-right tabular-nums', {
  variants: {
    variant: {
      default: '',
      best: [
        bestCostText,
        'relative isolate before:absolute before:inset-1 before:-z-10 before:bg-success/10',
      ],
      bestText: bestCostText,
    },
  },
  defaultVariants: { variant: 'default' },
})

export function CostCell({
  variant,
  joinsAbove = false,
  joinsBelow = false,
  className,
  ...props
}: ComponentProps<typeof TableCell> &
  VariantProps<typeof costCellVariants> & {
    joinsAbove?: boolean
    joinsBelow?: boolean
  }) {
  return (
    <TableCell
      className={cn(
        costCellVariants({ variant }),
        variant === 'best' && !joinsAbove && 'before:rounded-t-lg',
        variant === 'best' && !joinsBelow && 'before:rounded-b-lg',
        className,
      )}
      {...props}
    />
  )
}
