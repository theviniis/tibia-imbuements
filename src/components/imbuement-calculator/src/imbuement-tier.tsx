import { useController, useFormContext } from 'react-hook-form'
import type {
  ImbuementSettingsInput,
  ImbuementSettingsValues,
} from '../imbuement-settings-schema'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type ImbuementLevelSelectorProps = {
  data: { value: ImbuementSettingsValues['tier']; label: string }[]
}

export const ImbuementTierSelector = ({
  data = [],
}: ImbuementLevelSelectorProps) => {
  const { control } = useFormContext<
    ImbuementSettingsInput,
    unknown,
    ImbuementSettingsValues
  >()
  const {
    field: { ref: inputRef, ...field },
    fieldState,
  } = useController({ control, name: 'tier' })
  const errorId = 'tier-error'

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="tier">Tier</FieldLabel>
      <Select
        items={data}
        name={field.name}
        value={field.value}
        onValueChange={field.onChange}
      >
        <SelectTrigger
          id="tier"
          ref={inputRef}
          onBlur={field.onBlur}
          aria-invalid={fieldState.invalid}
          aria-describedby={fieldState.error ? errorId : undefined}
        >
          <SelectValue placeholder="Tier" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {data.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <FieldError id={errorId} errors={[fieldState.error]} />
    </Field>
  )
}
