import { useBudgetStore } from '@/budget-store'
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card'
import { Separator } from '../ui/separator'
import { ImbuementGoldToken } from './src/imbuement-gold-token'
import { ImbuementsCombobox } from './src/imbuement-combobox'
import { ImbuementTierSelector } from './src/imbuement-tier'
import { imbuementsData, tierOptionsData } from '@/lib/utils'
import { ImbuementQuantity } from './src/imbuement-quantity'
import { Button } from '../ui/button'
import { HugeiconsIcon } from '@hugeicons/react'
import { PlusIcon } from '@hugeicons/core-free-icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { Checkbox } from '../ui/checkbox'
import { Field, FieldGroup, FieldLabel } from '../ui/field'
import {
  imbuementSettingsSchema,
  type ImbuementSettingsInput,
  type ImbuementSettingsValues,
} from './imbuement-settings-schema'
import SettingsIcon from '@/assets/imbuements-config-flat.svg?react'
import { SummaryIcon } from '../imbuement-resume/table-cell'

export const ImbuementSettings = () => {
  const tokenPrice = useBudgetStore((state) => state.budget.tokenPrice)
  const includeApplicationFee = useBudgetStore(
    (state) => state.budget.includeApplicationFee,
  )
  const onTokenPriceChange = useBudgetStore((state) => state.setTokenPrice)
  const onApplicationFeeChange = useBudgetStore(
    (state) => state.setApplicationFee,
  )
  const addOrder = useBudgetStore((state) => state.addOrder)

  const form = useForm<
    ImbuementSettingsInput,
    unknown,
    ImbuementSettingsValues
  >({
    resolver: zodResolver(imbuementSettingsSchema),
    defaultValues: {
      id: '',
      tier: 'Powerful',
      quantity: 1,
      tokenPrice,
      includeApplicationFee,
    },
  })

  const submit = form.handleSubmit((values) => {
    const error = addOrder(values)
    if (error) {
      form.setError(
        'quantity',
        { type: 'orderLimit', message: error },
        {
          shouldFocus: true,
        },
      )
      return
    }
    form.resetField('id')
    form.resetField('quantity')
  })

  return (
    <FormProvider {...form}>
      <form noValidate onSubmit={submit}>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <SummaryIcon
                size="small"
                icon={SettingsIcon}
                background={false}
              />
              <h2>Configurar imbuements</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FieldGroup className="flex-col items-start gap-3 *:data-[slot=field]:w-full **:data-[slot=field-label]:min-h-6 **:data-[slot=field-label]:items-center sm:flex-row sm:flex-wrap sm:gap-4 sm:*:data-[slot=field]:w-auto sm:*:data-[slot=field]:flex-[1_1_9rem]">
              <ImbuementGoldToken onPriceChange={onTokenPriceChange} />
              <Separator orientation="vertical" className="hidden sm:block" />
              <ImbuementsCombobox data={imbuementsData} />
              <ImbuementTierSelector data={tierOptionsData} />
              <ImbuementQuantity />
              <Button
                type="submit"
                className="h-9.5 w-full sm:mt-9 sm:w-auto"
                disabled={form.formState.isSubmitting}
              >
                <HugeiconsIcon data-icon="inline-start" icon={PlusIcon} />
                Adicionar
              </Button>
            </FieldGroup>
            <Controller
              control={form.control}
              name="includeApplicationFee"
              render={({ field: { ref, name, value, onBlur, onChange } }) => (
                <Field orientation="horizontal" className="mt-3 w-fit">
                  <Checkbox
                    id="include-application-fee"
                    ref={ref}
                    name={name}
                    checked={value}
                    onBlur={onBlur}
                    onCheckedChange={(checked) => {
                      const include = checked === true
                      onChange(include)
                      onApplicationFeeChange(include)
                    }}
                  />
                  <FieldLabel htmlFor="include-application-fee">
                    Incluir taxa de aplicação (100%)
                  </FieldLabel>
                </Field>
              )}
            />
          </CardContent>
        </Card>
      </form>
    </FormProvider>
  )
}
