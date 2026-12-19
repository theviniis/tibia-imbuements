import { useEffect } from 'react'
import { useController, useFormContext, useWatch } from 'react-hook-form'
import { useBudgetStore } from '@/budget-store'
import { remainingQuantity } from '@/imbuement-limits'
import type {
  ImbuementSettingsInput,
  ImbuementSettingsValues,
} from '../imbuement-settings-schema'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from '@/components/ui/number-field'

export const ImbuementQuantity = () => {
  const { control, setValue } = useFormContext<
    ImbuementSettingsInput,
    unknown,
    ImbuementSettingsValues
  >()
  const id = useWatch({ control, name: 'id' })
  const orders = useBudgetStore((state) => state.budget.orders)
  const available = id ? remainingQuantity(orders, id) : 2
  const {
    field: { ref: inputRef, ...field },
    fieldState,
  } = useController({ control, name: 'quantity' })
  useEffect(() => {
    if (
      available > 0 &&
      typeof field.value === 'number' &&
      field.value > available
    ) {
      setValue('quantity', available, { shouldValidate: true })
    }
  }, [available, field.value, setValue])
  const errorId = 'quantity-error'

  return (
    <Field data-invalid={fieldState.invalid} className="max-w-fit">
      <FieldLabel htmlFor="quantity">Quantidade</FieldLabel>
      <NumberField
        id="quantity"
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
        min={1}
        max={Math.max(1, available)}
        disabled={Boolean(id) && available === 0}
        className="max-w-28"
      >
        <NumberFieldGroup>
          <NumberFieldDecrement aria-label="Diminuir quantidade" />
          <NumberFieldInput
            ref={inputRef}
            onBlur={field.onBlur}
            aria-invalid={fieldState.invalid}
            aria-describedby={fieldState.error ? errorId : undefined}
          />
          <NumberFieldIncrement aria-label="Aumentar quantidade" />
        </NumberFieldGroup>
      </NumberField>
      {id && (
        <span className="text-muted-foreground text-xs">
          Disponível: {available}
        </span>
      )}
      <FieldError id={errorId} errors={[fieldState.error]} />
    </Field>
  )
}
