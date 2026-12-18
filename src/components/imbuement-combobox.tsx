import { useEffect, useId, useState, type CSSProperties } from 'react'
import {
  Combobox,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxStatus,
  ComboboxTrigger,
} from '@ui-sdk/react/combobox'
import {
  GlassPopupAnchor,
  GlassPopupSurface,
  useGlassPopup,
} from './liquid-glass/glass-popup'

type Option = { value: string; label: string }

export function ImbuementCombobox({
  options,
  value,
  onValueChange,
}: {
  options: Option[]
  value: string | null
  onValueChange: (value: string | null) => void
}) {
  const anchorId = useId()
  const popup = useGlassPopup({ matchWidth: true, tempo: 'quick' })
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    if (query === debouncedQuery) return
    const timeout = window.setTimeout(() => setDebouncedQuery(query), 300)
    return () => window.clearTimeout(timeout)
  }, [query, debouncedQuery])

  const pending = query !== debouncedQuery
  const term = debouncedQuery.trim().toLowerCase()
  const matches = pending
    ? []
    : options.filter(({ label }) => label.toLowerCase().includes(term))

  return (
    <Combobox
      value={value}
      onValueChange={onValueChange}
      items={matches}
      itemToLabel={(id) =>
        options.find((option) => option.value === id)?.label ?? id
      }
      filter={false}
      status={pending ? 'loading' : 'idle'}
      onQueryChange={(text, { reason }) => {
        setQuery(reason === 'input-change' ? text : '')
        if (reason !== 'input-change') setDebouncedQuery('')
      }}
    >
      <div className="flex w-full min-w-0 flex-col gap-2">
        <ComboboxLabel className="flex h-6 items-center text-sm font-medium text-neutral-900 dark:text-neutral-100">
          Imbuement
        </ComboboxLabel>
        <div
          id={anchorId}
          data-glass-host=""
          className="relative flex h-12 items-center gap-1 rounded-full border border-black/10 bg-white/60 pr-4 pl-5 text-[15px] font-medium text-neutral-900 dark:border-white/15 dark:bg-white/10 dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
        >
          <GlassPopupAnchor popup={popup} />
          <ComboboxInput
            placeholder="Buscar imbuement"
            className="relative min-w-0 flex-1 bg-transparent outline-none focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-300"
          />
          <ComboboxClear
            aria-label="Limpar imbuement"
            className="relative grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-lg focus-visible:outline-2"
          >
            <span aria-hidden="true">×</span>
          </ComboboxClear>
          <ComboboxTrigger
            aria-label="Mostrar imbuements"
            className="relative grid size-7 shrink-0 cursor-pointer items-center justify-items-end rounded-full focus-visible:outline-2"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-4 shrink-0 opacity-60"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </ComboboxTrigger>
        </div>
      </div>
      <ComboboxContent
        anchor={`[id="${anchorId}"]`}
        align="start"
        sideOffset={12}
        data-glass-popup=""
        data-glass-skip=""
        className="w-64 max-w-[calc(100vw-2rem)] rounded-3xl p-1.5 text-[15px] text-neutral-900 outline-none dark:text-white data-[glass-tone=dark]:text-white data-[glass-tone=light]:text-neutral-900"
      >
        <GlassPopupSurface popup={popup} />
        <ComboboxList className="max-h-72 overflow-y-auto rounded-[18px] outline-none">
          {pending ? (
            <ComboboxStatus className="px-3.5 py-2">Buscando…</ComboboxStatus>
          ) : (
            <ComboboxEmpty className="px-3.5 py-2">
              Nenhum imbuement encontrado.
            </ComboboxEmpty>
          )}
          {matches.map(({ value, label }, index) => (
            <ComboboxItem
              key={value}
              value={value}
              label={label}
              style={{ '--glass-i': index } as CSSProperties}
              className="relative flex h-10 cursor-pointer items-center rounded-2xl px-3.5 font-medium outline-none select-none data-[highlighted]:bg-black/8 data-[selected]:font-semibold dark:data-[highlighted]:bg-white/12"
            >
              {label}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
