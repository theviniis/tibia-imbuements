export { cn } from 'cn'
import { tiers } from '@/budget'
import catalog from '@/data/imbuements.json'

export const sprite = (path: string) => import.meta.env.BASE_URL + path

export const imbuementsData = catalog.entries.map(
  ({ id, name, sprite, category }) => ({
    value: id,
    label: name,
    img: sprite,
    category,
  }),
)

export const tierOptionsData = tiers.map((tier) => ({
  value: tier,
  label: tier,
}))

export const format = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 0,
})
export const gold = (value: number) => format.format(value) + ' gp'
