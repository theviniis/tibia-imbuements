import { useMemo, useState } from 'react'
import { Combobox as ComboboxPrimitive } from '@base-ui/react'
import { useController, useFormContext } from 'react-hook-form'
import { useBudgetStore } from '@/budget-store'
import { remainingQuantity } from '@/imbuement-limits'
import type {
  ImbuementSettingsInput,
  ImbuementSettingsValues,
} from '../imbuement-settings-schema'
import { imbuementsData, sprite } from '@/lib/utils'
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
} from '@/components/ui/combobox'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { useDebounce } from '@/hooks/use-debounce'

type ImbuementOption = (typeof imbuementsData)[number]
type ImbuementGroup = {
  category: string
  label: string
  items: ImbuementOption[]
}

const categoryLabels = {
  'elemental-damage': 'Dano elemental',
  leech: 'Roubo de vida e mana',
  critical: 'Crítico',
  'elemental-protection': 'Proteção elemental',
  'skill-boost': 'Bônus de habilidade',
  support: 'Suporte',
}

const getLabel = (item: ImbuementOption) => item.label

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
  const availableGroups = useMemo(() => {
    return Object.entries(categoryLabels)
      .map(([category, label]) => ({
        category,
        label,
        items: data.filter(
          (item) =>
            item.category === category &&
            remainingQuantity(orders, item.value) > 0,
        ),
      }))
      .filter((group) => group.items.length > 0)
  }, [data, orders])
  const value = data.find((item) => item.value === field.value) ?? null
  const { contains } = ComboboxPrimitive.useFilter({ value })
  const filteredGroups = query
    ? availableGroups
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => contains(item, query, getLabel)),
        }))
        .filter((group) => group.items.length > 0)
    : availableGroups
  const errorId = 'imbuement-error'

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="imbuement">Imbuement</FieldLabel>
      <Combobox
        items={availableGroups}
        filteredItems={filteredGroups}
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
            {(group: ImbuementGroup) => (
              <ComboboxGroup key={group.category} items={group.items}>
                <ComboboxLabel>{group.label}</ComboboxLabel>
                <ComboboxCollection>
                  {(item: ImbuementOption) => (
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
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldError id={errorId} errors={[fieldState.error]} />
    </Field>
  )
}
