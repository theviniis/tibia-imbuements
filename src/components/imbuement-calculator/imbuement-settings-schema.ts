import { tiers, type Budget, type Order } from '@/budget'
import { imbuementsData } from '@/lib/utils'
import { z } from 'zod'

export const imbuementSettingsSchema = z.object({
  id: z
    .string({ error: 'Selecione um imbuement.' })
    .refine(
      (id) => imbuementsData.some((item) => item.value === id),
      'Selecione um imbuement do catálogo.',
    ),
  tier: z.preprocess(
    (tier: Order['tier'] | null) => tier,
    z.enum(tiers, { error: 'Selecione um tier.' }),
  ),
  quantity: z.preprocess(
    (quantity: number | null) => quantity,
    z
      .number({ error: 'Informe a quantidade.' })
      .int('Informe uma quantidade inteira.')
      .min(1, 'A quantidade mínima é 1.')
      .max(999, 'A quantidade máxima é 999.'),
  ),
  tokenPrice: z
    .number({ error: 'Informe um preço em GP.' })
    .int('Informe um preço inteiro em GP.')
    .min(0, 'O preço mínimo é 0 GP.')
    .max(999_999_999_999, 'O preço máximo é 9 bilhões de GP.')
    .nullable(),
  includeApplicationFee: z.boolean(),
}) satisfies z.ZodType<
  Order & Pick<Budget, 'tokenPrice' | 'includeApplicationFee'>
>

export type ImbuementSettingsInput = z.input<typeof imbuementSettingsSchema>
export type ImbuementSettingsValues = z.output<typeof imbuementSettingsSchema>
