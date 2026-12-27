import { useController, useFormContext } from 'react-hook-form'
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
  const { control } = useFormContext<
    ImbuementSettingsInput,
    unknown,
    ImbuementSettingsValues
  >()
  const {
    field: { ref: inputRef, ...field },
    fieldState,
  } = useController({ control, name: 'quantity' })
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
        max={999}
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
      <FieldError id={errorId} errors={[fieldState.error]} />
    </Field>
  )
}
