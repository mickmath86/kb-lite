'use client'

import { clsx } from 'clsx/lite'
import { useId, useRef, useState } from 'react'
import { DAYS, defaultHours, resolve } from '@/lib/onboarding/schema'
import { searchCategories, useGbp } from '@/lib/onboarding/gbp'
import { OTHER_TRADE, TRADE_GROUPS } from '@/lib/onboarding/trades'
import type { Guide } from '@/lib/onboarding/guides'
import type { Answers, Ctx, Field, FileRec, RowCol } from '@/lib/onboarding/types'
import { hostnameOf } from './util'

export const inputClass =
  'w-full rounded-lg border border-olive-950/15 bg-white px-4 py-3 text-sm text-olive-950 placeholder:text-olive-400 focus:outline-none focus:ring-2 focus:ring-olive-950/20 dark:border-white/10 dark:bg-olive-900 dark:text-white dark:placeholder:text-olive-500 dark:focus:ring-white/20 transition-colors'
const smallInput = inputClass.replace('px-4 py-3', 'px-3 py-2')

export type FieldProps = {
  field: Field
  answers: Answers
  ctx: Ctx
  value: unknown
  error?: string
  onChange: (v: unknown) => void
  ein: string
  onEin: (v: string) => void
  uploading: Record<string, number>
  onUpload: (fieldId: string, files: FileList) => void
  onRemoveFile: (f: FileRec) => void
  demoUrl: string | null
  /** Domain-account password, kept out of answers and saved encrypted. */
  secret: string
  onSecret: (v: string) => void
}

export function FieldRenderer(p: FieldProps) {
  const { field: f } = p
  const id = useId()
  const help = resolve(f.help, p.answers, p.ctx)
  const required = !!resolve(f.required ?? false, p.answers, p.ctx)
  const guide = resolve(f.guide, p.answers, p.ctx)
  const bare = f.type === 'checkbox' || f.type === 'consent' || f.type === 'demo' || f.type === 'note' || f.type === 'call_demo'

  if (f.type === 'note') {
    return (
      <div id={`field-${f.id}`} className="rounded-xl bg-olive-950/5 p-4 sm:col-span-2 dark:bg-white/5">
        <p className="text-sm font-semibold text-olive-950 dark:text-white">{f.label}</p>
        {f.body && <p className="mt-1 text-sm text-olive-700 dark:text-olive-300">{f.body}</p>}
        {guide && <GuideBox guide={guide} open />}
      </div>
    )
  }

  return (
    <div id={`field-${f.id}`} className={clsx('scroll-mt-28', f.half ? 'sm:col-span-1' : 'sm:col-span-2')}>
      {!bare && (
        <label htmlFor={id} className="mb-2 block text-sm font-semibold text-olive-950 dark:text-white">
          {f.label}
          {required && <span className="text-olive-500"> *</span>}
        </label>
      )}
      <Control {...p} id={id} />
      {help && !p.error && <p className="mt-1.5 text-xs text-olive-500">{help}</p>}
      {guide && <GuideBox guide={guide} />}
      {p.error && (
        <p role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">
          {p.error}
        </p>
      )}
    </div>
  )
}

/** Expandable step-by-step instructions with direct links. */
export function GuideBox({ guide, open = false }: { guide: Guide; open?: boolean }) {
  return (
    <details open={open} className="group mt-3 rounded-lg border border-olive-950/10 bg-white text-sm dark:border-white/10 dark:bg-olive-900/50">
      <summary className="flex cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden justify-between gap-3 px-4 py-3 font-medium text-olive-950 dark:text-white">
        <span>{guide.title}</span>
        <span className="shrink-0 text-xs text-olive-500"><span className="group-open:hidden">Show steps</span><span className="hidden group-open:inline">Hide</span></span>
      </summary>
      <div className="border-t border-olive-950/10 px-4 py-3 dark:border-white/10">
        <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-olive-700 dark:text-olive-300">
          {guide.steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        {guide.links && guide.links.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {guide.links.map((l) => (
              <a
                key={l.href} href={l.href} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center rounded-full bg-olive-950 px-3 py-1.5 text-xs font-medium text-white hover:bg-olive-800 dark:bg-white dark:text-olive-950"
              >
                {l.label} &#8599;
              </a>
            ))}
          </div>
        )}
        {guide.note && <p className="mt-3 text-xs text-olive-500">{guide.note}</p>}
      </div>
    </details>
  )
}

function Control(p: FieldProps & { id: string }) {
  const { field: f, value, onChange, id } = p
  const s = typeof value === 'string' ? value : ''
  switch (f.type) {
    case 'text': case 'email': case 'tel': case 'url':
      return (
        <input
          id={id} type={f.type === 'url' ? 'text' : f.type} inputMode={f.type === 'url' ? 'url' : undefined}
          value={s} onChange={(e) => onChange(e.target.value)} placeholder={f.placeholder} autoComplete={f.autoComplete}
          className={inputClass} aria-invalid={!!p.error}
        />
      )
    case 'textarea':
      return <textarea id={id} rows={4} value={s} onChange={(e) => onChange(e.target.value)} placeholder={f.placeholder} className={clsx(inputClass, 'resize-y')} />
    case 'select':
      return (
        <select id={id} value={s} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          <option value="">Select one</option>
          {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )
    case 'radio':
      return (
        <div id={id} role="radiogroup" className={clsx('grid grid-cols-1 gap-2.5', !f.options?.some((o) => o.hint) && 'sm:grid-cols-2')}>
          {f.options?.map((o) => (
            <Choice key={o.value} selected={s === o.value} label={o.label} hint={o.hint} onClick={() => onChange(o.value)} />
          ))}
        </div>
      )
    case 'checkboxes': {
      const arr = Array.isArray(value) ? (value as string[]) : []
      return (
        <div id={id} className="flex flex-wrap gap-2">
          {f.options?.map((o) => {
            const on = arr.includes(o.value)
            return (
              <Chip key={o.value} on={on} onClick={() => onChange(on ? arr.filter((x) => x !== o.value) : [...arr, o.value])}>
                {o.label}
              </Chip>
            )
          })}
        </div>
      )
    }
    case 'checkbox': case 'consent':
      return (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-olive-950/10 bg-white p-4 text-sm text-olive-800 dark:border-white/10 dark:bg-olive-900/50 dark:text-olive-200">
          <input id={id} type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-olive-950" />
          <span>
            {f.label}
            {f.type === 'consent' && f.id === 'consent_terms' && (
              <>
                {' '}<a href="/privacy" target="_blank" rel="noreferrer" className="underline">Read the Privacy Policy</a>.
              </>
            )}
            {!!resolve(f.required ?? false, p.answers, p.ctx) && <span className="text-olive-500"> *</span>}
          </span>
        </label>
      )
    case 'ein':
      return <EinInput id={id} value={p.ein} onChange={p.onEin} onFile={p.ctx.einOnFile} last4={p.ctx.einLast4} />
    case 'tags':
      return <Tags id={id} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} suggestions={f.suggestions?.(p.answers) ?? []} placeholder={f.placeholder} max={f.max} />
    case 'gbp_category':
      return <CategoryPicker id={id} value={s ? [s] : []} onChange={(v) => onChange(v[0] ?? '')} max={1} />
    case 'gbp_categories':
      return <CategoryPicker id={id} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} max={f.max ?? 4} exclude={p.answers.trade} />
    case 'gbp_services': {
      const cats = [p.answers.trade, ...(Array.isArray(p.answers.other_trades) ? p.answers.other_trades : [])].filter(Boolean) as string[]
      const opts = [...new Set(cats.flatMap((c) => p.ctx.gbpServices(c)))]
      return <MultiChips id={id} options={opts} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} selectAll />
    }
    case 'pick_from': {
      const opts = Array.isArray(p.answers[f.from ?? '']) ? (p.answers[f.from ?? ''] as string[]) : []
      const cur = (Array.isArray(value) ? (value as string[]) : []).filter((v) => opts.includes(v))
      return <MultiChips id={id} options={opts} value={cur} onChange={onChange} max={f.max} />
    }
    case 'secret':
      return <SecretInput id={id} value={p.secret} onChange={p.onSecret} onFile={p.ctx.secretOnFile} />
    case 'call_demo':
      return <CallDemo number={f.body ?? ''} />
    case 'trade':
      return <TradePicker id={id} value={s} onChange={onChange} />
    case 'trades': {
      const arr = Array.isArray(value) ? (value as string[]) : []
      return <Tags id={id} value={arr} onChange={onChange} suggestions={[]} options={TRADE_GROUPS.flatMap((g) => g.trades)} placeholder="Start typing a trade" />
    }
    case 'hours':
      return <Hours value={value as Answers | undefined} onChange={onChange} />
    case 'rows':
      return <Rows field={f} value={Array.isArray(value) ? (value as Answers[]) : []} onChange={onChange} />
    case 'file':
      return <FileDrop {...p} />
    case 'demo':
      return <DemoPreview url={p.demoUrl} />
    default:
      return null
  }
}

function Choice({ selected, label, hint, onClick }: { selected: boolean; label: string; hint?: string; onClick: () => void }) {
  return (
    <button
      type="button" role="radio" aria-checked={selected} onClick={onClick}
      className={clsx(
        'flex w-full cursor-pointer items-start gap-3 rounded-xl border p-4 text-left transition-all',
        selected ? 'border-olive-950 bg-olive-950/5 dark:border-white dark:bg-white/5' : 'border-olive-950/10 bg-white hover:border-olive-950/30 dark:border-white/10 dark:bg-olive-900/50',
      )}
    >
      <span className={clsx('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2', selected ? 'border-olive-950 dark:border-white' : 'border-olive-950/30 dark:border-white/30')}>
        {selected && <span className="size-2.5 rounded-full bg-olive-950 dark:bg-white" />}
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-olive-950 dark:text-white">{label}</span>
        {hint && <span className="text-sm text-olive-600 dark:text-olive-400">{hint}</span>}
      </span>
    </button>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button" aria-pressed={on} onClick={onClick}
      className={clsx(
        'rounded-full border px-3.5 py-1.5 text-sm transition-colors',
        on ? 'border-olive-950 bg-olive-950 text-white dark:border-white dark:bg-white dark:text-olive-950' : 'border-olive-950/15 bg-white text-olive-800 hover:border-olive-950/40 dark:border-white/15 dark:bg-olive-900 dark:text-olive-200',
      )}
    >
      {children}
    </button>
  )
}

function EinInput({ id, value, onChange, onFile, last4 }: { id: string; value: string; onChange: (v: string) => void; onFile: boolean; last4: string | null }) {
  const format = (raw: string) => {
    const d = raw.replace(/\D/g, '').slice(0, 9)
    return d.length > 2 ? `${d.slice(0, 2)}-${d.slice(2)}` : d
  }
  return (
    <div>
      <input
        id={id} inputMode="numeric" autoComplete="off" value={value} onChange={(e) => onChange(format(e.target.value))}
        placeholder={onFile ? `Saved, ending in ${last4 ?? '••••'}. Type to replace.` : 'XX-XXXXXXX'} className={inputClass}
      />
      {onFile && !value && <p className="mt-1.5 text-xs text-olive-500">Your EIN is saved securely. Leave this blank to keep it.</p>}
    </div>
  )
}

function Tags({ id, value, onChange, suggestions, placeholder, options, max }: { id: string; value: string[]; onChange: (v: unknown) => void; suggestions: string[]; placeholder?: string; options?: string[]; max?: number }) {
  const [draft, setDraft] = useState('')
  const listId = `${id}-list`
  const add = (raw: string) => {
    const items = raw.split(',').map((x) => x.trim()).filter(Boolean)
    const next = [...value]
    for (const it of items) if (!next.some((x) => x.toLowerCase() === it.toLowerCase())) next.push(it)
    onChange(max ? next.slice(0, max) : next)
    setDraft('')
  }
  return (
    <div>
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {value.map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-olive-950 py-1 pr-1.5 pl-3 text-sm text-white dark:bg-white dark:text-olive-950">
              {t}
              <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="flex size-5 items-center justify-center rounded-full hover:bg-white/20 dark:hover:bg-olive-950/10">×</button>
            </span>
          ))}
        </div>
      )}
      {max && value.length >= max ? (
        <p className="text-xs text-olive-500">That is {max}. Remove one to change it.</p>
      ) : <input
        id={id} value={draft} list={options ? listId : undefined} placeholder={placeholder ?? 'Type and press Enter'} className={inputClass}
        onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (draft.trim()) add(draft) } }}
        onBlur={() => draft.trim() && add(draft)}
      />}
      {options && <datalist id={listId}>{options.map((o) => <option key={o} value={o} />)}</datalist>}
      {suggestions.filter((s) => !value.includes(s)).length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {suggestions.filter((s) => !value.includes(s)).map((s) => (
            <button key={s} type="button" onClick={() => onChange([...value, s])} className="rounded-full border border-dashed border-olive-950/25 px-3 py-1 text-xs text-olive-700 hover:border-olive-950/60 dark:border-white/25 dark:text-olive-300">
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function TradePicker({ id, value, onChange }: { id: string; value: string; onChange: (v: unknown) => void }) {
  const [q, setQ] = useState('')
  const groups = TRADE_GROUPS.map((g) => ({ ...g, trades: g.trades.filter((t) => t.toLowerCase().includes(q.trim().toLowerCase())) })).filter((g) => g.trades.length)
  return (
    <div>
      <input
        value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search trades" className={clsx(inputClass, 'mb-2')}
        aria-label="Filter trades"
      />
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
        <option value="">Select your trade</option>
        {value && !groups.some((g) => g.trades.includes(value)) && value !== OTHER_TRADE && <option value={value}>{value}</option>}
        {groups.map((g) => (
          <optgroup key={g.group} label={g.group}>
            {g.trades.map((t) => <option key={t} value={t}>{t}</option>)}
          </optgroup>
        ))}
        <option value={OTHER_TRADE}>{OTHER_TRADE}</option>
      </select>
    </div>
  )
}

const TIMES: [string, string][] = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2)
  const m = i % 2 ? '30' : '00'
  const label = `${h % 12 === 0 ? 12 : h % 12}:${m} ${h < 12 ? 'AM' : 'PM'}`
  return [`${String(h).padStart(2, '0')}:${m}`, label]
})

function Hours({ value, onChange }: { value?: Answers; onChange: (v: unknown) => void }) {
  const hours = value && Object.keys(value).length ? value : defaultHours()
  const set = (k: string, patch: Partial<{ open: string; close: string; closed: boolean }>) => onChange({ ...hours, [k]: { ...hours[k], ...patch } })
  const toggle = (k: string, closed: boolean) =>
    set(k, closed ? { closed: true, open: '', close: '' } : { closed: false, open: hours[k]?.open || '08:00', close: hours[k]?.close || '17:00' })
  const timeSelect = (k: string, which: 'open' | 'close', label: string, v: string, disabled: boolean) => (
    <select aria-label={`${label} ${which === 'open' ? 'opens' : 'closes'}`} value={v} disabled={disabled} onChange={(e) => set(k, { [which]: e.target.value })} className={clsx(smallInput, 'disabled:opacity-40')}>
      <option value="">{disabled ? '' : 'Select'}</option>
      {TIMES.map(([t, l]) => <option key={t} value={t}>{l}</option>)}
    </select>
  )
  return (
    <div className="overflow-hidden rounded-lg border border-olive-950/10 bg-white dark:border-white/10 dark:bg-olive-900/50">
      <table className="w-full text-sm">
        <thead className="bg-olive-950/5 text-left text-xs font-semibold text-olive-600 dark:bg-white/5 dark:text-olive-400">
          <tr>
            <th className="w-16 px-3 py-2 text-center">Closed</th>
            <th className="px-3 py-2">Day</th>
            <th className="px-3 py-2">Open</th>
            <th className="px-3 py-2">Close</th>
          </tr>
        </thead>
        <tbody>
          {DAYS.map(([k, label]) => {
            const d = hours[k] ?? { open: '', close: '', closed: true }
            return (
              <tr key={k} className="border-t border-olive-950/10 dark:border-white/10">
                <td className="px-3 py-2 text-center">
                  <input type="checkbox" aria-label={`Closed on ${label}`} checked={!!d.closed} onChange={(e) => toggle(k, e.target.checked)} className="size-4 accent-olive-950" />
                </td>
                <td className="px-3 py-2 font-medium text-olive-950 dark:text-white"><span className="sm:hidden">{label.slice(0, 3)}</span><span className="max-sm:hidden">{label}</span></td>
                <td className="px-2 py-2">{timeSelect(k, 'open', label, d.closed ? '' : d.open, !!d.closed)}</td>
                <td className="px-2 py-2">{timeSelect(k, 'close', label, d.closed ? '' : d.close, !!d.closed)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function CategoryPicker({ id, value, onChange, max, exclude }: { id: string; value: string[]; onChange: (v: string[]) => void; max: number; exclude?: string }) {
  const gbp = useGbp()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const matches = searchCategories(gbp.names, q).filter((n) => !value.includes(n) && n !== exclude)
  const full = value.length >= max
  const pick = (n: string) => { onChange(max === 1 ? [n] : [...value, n].slice(0, max)); setQ(''); setOpen(false) }
  return (
    <div>
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {value.map((t) => (
            <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-olive-950 py-1 pr-1.5 pl-3 text-sm text-white dark:bg-white dark:text-olive-950">
              {t}
              <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="flex size-5 items-center justify-center rounded-full hover:bg-white/20 dark:hover:bg-olive-950/10">×</button>
            </span>
          ))}
        </div>
      )}
      {(!full || max === 1) && (
        <div className="relative">
          <input
            id={id} value={q} autoComplete="off" role="combobox" aria-expanded={open && matches.length > 0}
            placeholder={!gbp.ready ? 'Loading Google categories...' : max === 1 && value.length ? 'Search to change it' : 'Search, like "plumber" or "roofing"'}
            disabled={!gbp.ready} className={inputClass}
            onChange={(e) => { setQ(e.target.value); setOpen(true) }}
            onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (matches[0]) pick(matches[0]) } }}
          />
          {open && q.trim() && (
            <ul role="listbox" className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-olive-950/15 bg-white py-1 text-sm shadow-lg dark:border-white/10 dark:bg-olive-900">
              {matches.length === 0 && <li className="px-4 py-2 text-olive-500">No Google category matches. Try a shorter word.</li>}
              {matches.map((n) => (
                <li key={n}>
                  <button type="button" role="option" aria-selected={false} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(n)} className="w-full px-4 py-2 text-left text-olive-950 hover:bg-olive-950/5 dark:text-white dark:hover:bg-white/5">{n}</button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

function MultiChips({ id, options, value, onChange, max, selectAll }: { id: string; options: string[]; value: string[]; onChange: (v: unknown) => void; max?: number; selectAll?: boolean }) {
  const full = !!max && value.length >= max
  return (
    <div id={id}>
      {selectAll && options.length > 3 && (
        <div className="mb-2 flex gap-3 text-xs">
          <button type="button" onClick={() => onChange(options)} className="text-olive-700 underline dark:text-olive-300">Select all</button>
          {value.length > 0 && <button type="button" onClick={() => onChange([])} className="text-olive-500 underline">Clear</button>}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o)
          return (
            <button
              key={o} type="button" aria-pressed={on} disabled={!on && full}
              onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])}
              className={clsx(
                'rounded-full border px-3.5 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40',
                on ? 'border-olive-950 bg-olive-950 text-white dark:border-white dark:bg-white dark:text-olive-950' : 'border-olive-950/15 bg-white text-olive-800 hover:border-olive-950/40 dark:border-white/15 dark:bg-olive-900 dark:text-olive-200',
              )}
            >
              {o}
            </button>
          )
        })}
      </div>
      {max && <p className="mt-2 text-xs text-olive-500">{value.length} of {max} picked</p>}
    </div>
  )
}

function SecretInput({ id, value, onChange, onFile }: { id: string; value: string; onChange: (v: string) => void; onFile: boolean }) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <div className="relative">
        <input
          id={id} type={show ? 'text' : 'password'} autoComplete="new-password" value={value} onChange={(e) => onChange(e.target.value)}
          placeholder={onFile ? 'Saved. Type to replace it.' : ''} className={clsx(inputClass, 'pr-16')}
        />
        <button type="button" onClick={() => setShow(!show)} className="absolute inset-y-0 right-3 text-xs text-olive-500 underline">{show ? 'Hide' : 'Show'}</button>
      </div>
      {onFile && !value && <p className="mt-1.5 text-xs text-olive-500">Your password is saved and encrypted. Leave this blank to keep it.</p>}
    </div>
  )
}

function CallDemo({ number }: { number: string }) {
  const d = number.replace(/\D/g, '').slice(-10)
  const pretty = d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : number
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-olive-950/10 bg-white p-4 dark:border-white/10 dark:bg-olive-900/50">
      <div>
        <p className="text-sm font-semibold text-olive-950 dark:text-white">Hear it for yourself</p>
        <p className="mt-0.5 text-sm text-olive-600 dark:text-olive-400">Call our demo receptionist at {pretty} and pretend you are a customer.</p>
      </div>
      <a href={`tel:${number}`} className="inline-flex shrink-0 items-center rounded-full bg-olive-950 px-4 py-2 text-sm font-medium text-white hover:bg-olive-800 dark:bg-olive-300 dark:text-olive-950">
        Call {pretty}
      </a>
    </div>
  )
}

function Rows({ field, value, onChange }: { field: Field; value: Answers[]; onChange: (v: unknown) => void }) {
  const cols = field.columns ?? []
  const rows = value.length ? value : [{}]
  const update = (i: number, c: RowCol, v: unknown) => onChange(rows.map((r, j) => (j === i ? { ...r, [c.id]: v } : r)))
  return (
    <div className="flex flex-col gap-3">
      {rows.map((r, i) => (
        <div key={i} className="rounded-lg border border-olive-950/10 bg-white p-3 dark:border-white/10 dark:bg-olive-900/50">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
            {cols.map((c) => (
              <div key={c.id} className={clsx(c.type === 'checkbox' ? 'sm:col-span-1' : cols.length > 3 ? 'sm:col-span-2' : 'sm:col-span-2')}>
                <label className="mb-1 block text-xs font-medium text-olive-600 dark:text-olive-400">{c.label}{c.required && ' *'}</label>
                {c.type === 'checkbox' ? (
                  <input type="checkbox" aria-label={c.label} checked={r[c.id] === true} onChange={(e) => update(i, c, e.target.checked)} className="mt-2 size-4 accent-olive-950" />
                ) : c.type === 'select' ? (
                  <select value={(r[c.id] as string) ?? ''} onChange={(e) => update(i, c, e.target.value)} className={smallInput}>
                    <option value="">Select</option>
                    {c.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                ) : (
                  <input type={c.type === 'number' ? 'number' : c.type} inputMode={c.type === 'number' ? 'decimal' : undefined} value={(r[c.id] as string) ?? ''} placeholder={c.placeholder} onChange={(e) => update(i, c, e.target.value)} className={smallInput} />
                )}
              </div>
            ))}
          </div>
          {rows.length > 1 && (
            <button type="button" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="mt-2 text-xs text-olive-500 underline hover:text-olive-800">Remove row</button>
          )}
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rows, {}])} className="self-start rounded-full border border-olive-950/20 px-4 py-1.5 text-sm font-medium text-olive-950 hover:bg-olive-950/5 dark:border-white/20 dark:text-white">
        Add another
      </button>
    </div>
  )
}

const fmtSize = (n: number | null) => (n ? (n > 1_000_000 ? `${(n / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1000))} KB`) : '')

function FileDrop(p: FieldProps & { id: string }) {
  const f = p.field
  const input = useRef<HTMLInputElement>(null)
  const mine = p.ctx.files.filter((x) => x.field_id === f.id)
  const max = f.maxFiles ?? 1
  const busy = p.uploading[f.id] ?? 0
  const full = mine.length + busy >= max
  return (
    <div>
      {mine.length > 0 && (
        <ul className="mb-2 flex flex-col gap-2">
          {mine.map((x) => (
            <li key={x.id} className="flex items-center justify-between gap-3 rounded-lg border border-olive-950/10 bg-white px-3 py-2 text-sm dark:border-white/10 dark:bg-olive-900/50">
              <span className="min-w-0 truncate text-olive-950 dark:text-white">{x.name} <span className="text-olive-500">{fmtSize(x.size)}</span></span>
              <button type="button" onClick={() => p.onRemoveFile(x)} className="shrink-0 text-xs text-olive-500 underline hover:text-olive-800">Remove</button>
            </li>
          ))}
        </ul>
      )}
      {busy > 0 && <p className="mb-2 text-sm text-olive-600">Uploading {busy} file{busy > 1 ? 's' : ''}...</p>}
      {!full && (
        <>
          <input
            id={p.id} ref={input} type="file" accept={f.accept} multiple={max > 1} className="sr-only"
            onChange={(e) => { if (e.target.files?.length) p.onUpload(f.id, e.target.files); e.target.value = '' }}
          />
          <button type="button" onClick={() => input.current?.click()} className="w-full rounded-lg border-2 border-dashed border-olive-950/20 px-4 py-6 text-center text-sm text-olive-700 hover:border-olive-950/50 dark:border-white/20 dark:text-olive-300">
            {max > 1 ? 'Choose files' : 'Choose a file'} <span className="text-olive-500">(up to 15 MB each)</span>
          </button>
        </>
      )}
    </div>
  )
}

export function DemoPreview({ url }: { url: string | null }) {
  const [loaded, setLoaded] = useState(false)
  if (!url) return null
  return (
    <div className="overflow-hidden rounded-xl border border-olive-950/10 bg-white dark:border-white/10 dark:bg-olive-900/50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-olive-950/10 px-4 py-3 dark:border-white/10">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-olive-950 dark:text-white">Your demo site</p>
          <p className="truncate text-xs text-olive-500">{hostnameOf(url)}</p>
        </div>
        <a
          href={url} target="_blank" rel="noopener noreferrer"
          onClick={(e) => { const w = window.open(url, 'kickbord_demo', 'popup,width=1280,height=860'); if (w) { e.preventDefault(); w.focus() } }}
          className="inline-flex shrink-0 items-center rounded-full bg-olive-950 px-4 py-1.5 text-sm font-medium text-white hover:bg-olive-800 dark:bg-olive-300 dark:text-olive-950"
        >
          Open in a new window &#8599;
        </a>
      </div>
      {/* Desktop-size page shown at 40% so the client sees the whole layout in a small box. */}
      <div className="relative h-56 overflow-hidden bg-olive-100 sm:h-64 dark:bg-olive-950">
        <iframe
          src={url} title="Your demo website" loading="lazy" referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          onLoad={() => setLoaded(true)}
          style={{ position: 'absolute', top: 0, left: 0, width: '250%', height: '250%', transform: 'scale(0.4)', transformOrigin: '0 0', border: 0 }}
          className={clsx(!loaded && 'opacity-0')}
        />
        {!loaded && <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-olive-500">Loading preview...</p>}
      </div>
      <p className="border-t border-olive-950/10 px-4 py-2.5 text-xs text-olive-500 dark:border-white/10">
        This is a small preview. Use Open in a new window to scroll through the full site.
      </p>
    </div>
  )
}
