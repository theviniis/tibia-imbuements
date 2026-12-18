'use client'

import * as React from 'react'
import { NumberField as BaseNumberField } from '@base-ui/react/number-field'
import { HugeiconsIcon } from '@hugeicons/react'
import { MinusSignIcon, PlusSignIcon } from '@hugeicons/core-free-icons'

import { cn } from 'cn'

function NumberField({
  className,
  ...props
}: React.ComponentProps<typeof BaseNumberField.Root>) {
  return (
    <BaseNumberField.Root
      data-slot="number-field"
      className={cn('flex flex-col gap-2', className)}
      {...props}
    />
  )
}

function NumberFieldGroup({
  className,
  ...props
}: React.ComponentProps<typeof BaseNumberField.Group>) {
  return (
    <BaseNumberField.Group
      data-slot="number-field-group"
      className={cn(
        'border-input flex h-9.5 w-full min-w-0 items-center justify-between rounded-lg border bg-transparent transition-colors outline-none',
        'dark:bg-input/30',
        'focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-3',
        'data-disabled:bg-input/50 dark:data-disabled:bg-input/80 data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50',
        'aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 aria-invalid:ring-3',
        className,
      )}
      {...props}
    />
  )
}

function NumberFieldDecrement({
  className,
  children,
  ...props
}: React.ComponentProps<typeof BaseNumberField.Decrement>) {
  return (
    <BaseNumberField.Decrement
      data-slot="number-field-decrement"
      className={cn(
        'text-muted-foreground hover:text-foreground flex h-full w-8 shrink-0 cursor-pointer items-center justify-center rounded-l-lg px-2 transition-colors outline-none',
        'focus-visible:ring-ring focus-visible:ring-2',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children ?? (
        <HugeiconsIcon
          icon={MinusSignIcon}
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
    </BaseNumberField.Decrement>
  )
}

function NumberFieldInput({
  className,
  ...props
}: React.ComponentProps<typeof BaseNumberField.Input>) {
  return (
    <BaseNumberField.Input
      data-slot="number-field-input"
      className={cn(
        'placeholder:text-muted-foreground h-full w-full min-w-0 bg-transparent px-2.5 py-1 text-center text-base font-medium tabular-nums outline-none md:text-sm',
        'disabled:cursor-not-allowed',
        className,
      )}
      {...props}
    />
  )
}

function NumberFieldIncrement({
  className,
  children,
  ...props
}: React.ComponentProps<typeof BaseNumberField.Increment>) {
  return (
    <BaseNumberField.Increment
      data-slot="number-field-increment"
      className={cn(
        'text-muted-foreground hover:text-foreground flex h-full w-8 shrink-0 cursor-pointer items-center justify-center rounded-r-lg px-2 transition-colors outline-none',
        'focus-visible:ring-ring focus-visible:ring-2',
        'disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {children ?? (
        <HugeiconsIcon
          icon={PlusSignIcon}
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
    </BaseNumberField.Increment>
  )
}

export {
  NumberField,
  NumberFieldGroup,
  NumberFieldDecrement,
  NumberFieldInput,
  NumberFieldIncrement,
}
