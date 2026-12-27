import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import type { ComponentProps } from 'react'
import { SummaryIcon } from '../imbuement-resume/table-cell'

const Root = ({ className = '', ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'glass-surface border-border/50 shadow-foreground/5 text-card-foreground bg-muted/20 grid grid-cols-[auto_1fr] items-center gap-x-3 rounded-lg border px-4 py-2 text-sm shadow-sm',
      className,
    )}
    {...props}
  />
)

const Icon = (props: ComponentProps<typeof SummaryIcon>) => (
  <SummaryIcon size="small" background={false} {...props} />
)

const Content = (props: ComponentProps<'div'>) => <div {...props} />

const Title = (props: ComponentProps<'p'>) => (
  <p className="text-muted-foreground text-sm" {...props} />
)

const bodyVariants = cva('font-bold', {
  variants: {
    variant: {
      default: '',
      success: 'text-success',
      warning: 'text-warning',
      destructive: 'text-destructive',
    },
  },
  defaultVariants: { variant: 'default' },
})

type BodyProps = ComponentProps<'div'> & VariantProps<typeof bodyVariants>

const Body = ({ className, variant, ...props }: BodyProps) => (
  <div className={cn(bodyVariants({ variant }), className)} {...props} />
)

export const ShoppingListResumeCardItem = Object.assign(Root, {
  Icon,
  Content,
  Title,
  Body,
})
