import { useState } from 'react'
import { Input, InputGroup } from '@ui-sdk/react/input'
import { GlassInput, type GlassInputProps } from './liquid-glass/glass-input'
import { GlassPopupAnchor, useGlassPopup } from './liquid-glass/glass-popup'

const groupDigits = (digits: string) =>
  digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

function SelectorInput({
  className,
  inputClassName,
  ...input
}: Omit<GlassInputProps, 'size' | 'clearable'>) {
  const glass = useGlassPopup({ tempo: 'quick' })

  return (
    <InputGroup
      data-glass-host=""
      className={`relative flex h-12 cursor-text items-center rounded-full border border-black/10 bg-white/60 pr-4 pl-5 text-[15px] font-medium text-neutral-900 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900 ${className ?? ''}`}
    >
      <GlassPopupAnchor popup={glass} />
      <Input
        {...input}
        className={`relative h-full min-w-0 flex-1 bg-transparent outline-none placeholder:font-normal placeholder:text-current/50 ${inputClassName ?? ''}`}
      />
    </InputGroup>
  )
}

type GlassNumberInputProps = Pick<
  GlassInputProps,
  'id' | 'size' | 'className' | 'placeholder' | 'aria-label'
> & {
  min: number
  max: number
  value: number | null
  allowEmpty?: boolean
  appearance?: 'selector'
  onNumberChange: (value: number | null) => void
}

export function GlassNumberInput({
  min,
  max,
  value,
  allowEmpty = false,
  appearance,
  onNumberChange,
  className,
  size,
  ...props
}: GlassNumberInputProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const selector = appearance === 'selector'
  const Field = selector ? SelectorInput : GlassInput

  return (
    <Field
      {...props}
      {...(selector ? {} : { size, clearable: false })}
      className={className}
      type="text"
      role="spinbutton"
      inputMode="numeric"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value ?? undefined}
      required={!allowEmpty}
      inputClassName={
        selector
          ? 'text-left text-[15px] tabular-nums focus-visible:outline-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-300'
          : 'text-right tabular-nums focus-visible:outline-2 focus-visible:outline-neutral-600 dark:focus-visible:outline-neutral-300'
      }
      value={draft ?? groupDigits(String(value ?? ''))}
      onBlur={() => setDraft(null)}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
        event.preventDefault()
        const next =
          value === null ? min : value + (event.key === 'ArrowUp' ? 1 : -1)
        if (next >= min && next <= max) {
          setDraft(null)
          onNumberChange(next)
        }
      }}
      onValueChange={(next, details) => {
        if (!/^[\d,]*$/.test(next)) {
          details.cancel()
          return
        }
        const digits = next.replaceAll(',', '')
        const formatted = groupDigits(digits)
        setDraft(formatted)

        const input = details.event?.target
        if (next !== formatted && input instanceof HTMLInputElement) {
          const digitsAfter = next
            .slice(input.selectionEnd ?? next.length)
            .replaceAll(',', '').length
          let caret = formatted.length
          for (let remaining = digitsAfter; remaining > 0 && caret > 0;) {
            if (formatted[--caret] !== ',') remaining--
          }
          requestAnimationFrame(() => {
            if (document.activeElement === input && input.value === formatted) {
              input.setSelectionRange(caret, caret)
            }
          })
        }

        if (digits === '') {
          if (allowEmpty) onNumberChange(null)
          return
        }
        const number = Number(digits)
        if (Number.isSafeInteger(number) && number >= min && number <= max) {
          onNumberChange(number)
        }
      }}
    />
  )
}
