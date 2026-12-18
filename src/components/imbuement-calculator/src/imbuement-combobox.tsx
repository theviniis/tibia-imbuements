import { useMemo, useState } from 'react'
import { Combobox as ComboboxPrimitive } from '@base-ui/react'
import { useController, useFormContext } from 'react-hook-form'
import { useBudgetStore } from '@/budget-store'
import type {
  ImbuementSettingsInput,
  ImbuementSettingsValues,
} from '../imbuement-settings-schema'
import { imbuementsData, sprite } from '@/lib/utils'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { useDebounce } from '@/hooks/use-debounce'

const getLabel = (item: (typeof imbuementsData)[number]) => item.label

export const ImbuementsCombobox = ({
  data,
}: {
  data: typeof imbuementsData
}) => {
  const { control } = useFormContext<
    ImbuementSettingsInput,
    unknown,
    ImbuementSettingsValues
  >()
  const {
    field: { ref: inputRef, ...field },
    fieldState,
  } = useController({ control, name: 'id' })
  const [isSearching, setIsSearching] = useState(false)
  const [query, setQuery] = useState('')
  const { debounce, cancel } = useDebounce()
  const orders = useBudgetStore((state) => state.budget.orders)
  const availableItems = useMemo(() => {
    const addedIds = new Set(orders.map((order) => order.id))
    return data.filter((item) => !addedIds.has(item.value))
  }, [data, orders])
  const value = data.find((item) => item.value === field.value) ?? null
  const { contains } = ComboboxPrimitive.useFilter({ value })
  const filteredItems = query
    ? availableItems.filter((item) => contains(item, query, getLabel))
    : availableItems
  const errorId = 'imbuement-error'

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="imbuement">Imbuement</FieldLabel>
      <Combobox
        items={availableItems}
        filteredItems={filteredItems}
        name={field.name}
        value={value}
        itemToStringLabel={getLabel}
        itemToStringValue={(item) => item.value}
        onInputValueChange={(text, { reason }) => {
          if (reason === 'input-change' && text.trim()) {
            debounce(() => setQuery(text.trim()))
          } else {
            cancel()
            setQuery('')
          }
        }}
        onOpenChange={(open) => {
          if (open) return
          cancel()
          setQuery('')
        }}
        onValueChange={(item) => {
          setIsSearching(false)
          field.onChange(item?.value ?? '')
        }}
      >
        <ComboboxInput
          ref={inputRef}
          onInput={() => setIsSearching(true)}
          onBlur={() => {
            setIsSearching(false)
            field.onBlur()
          }}
          aria-invalid={fieldState.invalid}
          aria-describedby={fieldState.error ? errorId : undefined}
          id="imbuement"
          placeholder="Selecione um imbuement"
          className={
            field.value && !isSearching ? '[&_input]:capitalize' : undefined
          }
          showClear
        />
        <ComboboxContent>
          <ComboboxEmpty>Nenhum imbuement encontrado.</ComboboxEmpty>
          <ComboboxList>
            {(item: (typeof data)[number]) => (
              <ComboboxItem key={item.value} value={item}>
                <img
                  src={sprite(item.img)}
                  alt=""
                  width={120}
                  height={120}
                  decoding="async"
                  className="block h-auto w-full max-w-6 rounded object-cover"
                />
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldError id={errorId} errors={[fieldState.error]} />
    </Field>
  )
}
