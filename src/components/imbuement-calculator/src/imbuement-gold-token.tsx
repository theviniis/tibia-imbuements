import type { ComponentProps } from 'react'
import { useController, useFormContext } from 'react-hook-form'
import {
  imbuementSettingsSchema,
  type ImbuementSettingsInput,
  type ImbuementSettingsValues,
} from '../imbuement-settings-schema'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
} from '@/components/ui/number-field'
import { sprite } from '@/lib/utils'
import { useDebounce } from '@/hooks/use-debounce'
import catalog from '@/data/imbuements.json'

type NumberInputProps = ComponentProps<typeof NumberFieldInput>

const allowNativePaste: NonNullable<NumberInputProps['onPaste']> = (event) => {
  event.preventBaseUIHandler()
}

const applyPriceMask: NonNullable<NumberInputProps['onChange']> = (event) => {
  const input = event.currentTarget
  const digits = input.value.replace(/\D/g, '')
  const masked = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  if (masked === input.value) return

  const digitsAfterCaret = input.value
    .slice(input.selectionEnd ?? input.value.length)
    .replace(/\D/g, '').length
  let caret = masked.length
  let remaining = digitsAfterCaret
  while (caret > 0 && remaining > 0) {
    caret -= 1
    if (masked[caret] !== '.') remaining -= 1
  }

  input.value = masked
  input.setSelectionRange(caret, caret)
}

const skipGroupSeparator: NonNullable<NumberInputProps['onKeyDown']> = (
  event,
) => {
  const input = event.currentTarget
  const caret = input.selectionStart
  if (caret === null || caret !== input.selectionEnd) return

  if (event.key === 'Backspace' && input.value[caret - 1] === '.') {
    input.setSelectionRange(caret - 1, caret - 1)
  }
  if (event.key === 'Delete' && input.value[caret] === '.') {
    input.setSelectionRange(caret + 1, caret + 1)
  }
}

export const ImbuementGoldToken = ({
  onPriceChange,
}: {
  onPriceChange: (price: number | null) => void
}) => {
  const { control } = useFormContext<
    ImbuementSettingsInput,
    unknown,
    ImbuementSettingsValues
  >()
  const {
    field: { ref: inputRef, ...field },
    fieldState,
  } = useController({ control, name: 'tokenPrice' })
  const { debounce, cancel } = useDebounce()
  const errorId = 'gt-price-error'

  function changePrice(price: number | null) {
    field.onChange(price)
    const result = imbuementSettingsSchema.shape.tokenPrice.safeParse(price)
    if (result.success) debounce(() => onPriceChange(result.data))
    else cancel()
  }

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="gt-price">
        <img
          src={sprite(catalog.token)}
          alt="Imagem do Gold Token"
          width={24}
          height={24}
          className="shrink-0"
        />
        <span>Preço do Gold Token</span>
      </FieldLabel>
      <NumberField
        id="gt-price"
        name={field.name}
        value={field.value}
        onValueChange={changePrice}
        min={0}
        max={999_999_999_999}
        locale="pt-BR"
        inputMode="numeric"
        format={{ useGrouping: 'always' }}
      >
        <NumberFieldGroup aria-invalid={fieldState.invalid}>
          <NumberFieldInput
            ref={inputRef}
            onBlur={field.onBlur}
            onPaste={allowNativePaste}
            onChange={applyPriceMask}
            onKeyDown={skipGroupSeparator}
            className="text-left"
            placeholder="50.000"
            aria-invalid={fieldState.invalid}
            aria-describedby={fieldState.error ? errorId : undefined}
          />
        </NumberFieldGroup>
      </NumberField>
      <FieldError id={errorId} errors={[fieldState.error]} />
    </Field>
  )
}
