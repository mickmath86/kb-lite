'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { clsx } from 'clsx/lite'

// ─────────────────────────────────────────────────────────────────────────────
// Shared styling
// ─────────────────────────────────────────────────────────────────────────────

const ACCENT = 'text-[oklch(82%_0.15_135)]'
const ACCENT_BG = 'bg-[oklch(82%_0.15_135)]'
const PANEL =
  'relative overflow-hidden rounded-2xl bg-olive-950 text-white ring-1 ring-black/5 ' +
  'bg-[radial-gradient(ellipse_at_top_right,oklch(42%_0.09_140/0.55),transparent_55%),radial-gradient(ellipse_at_bottom_left,oklch(30%_0.05_120/0.6),transparent_60%)]'

function Mono({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={clsx('font-mono text-[10px] font-semibold uppercase tracking-widest text-white/50', className)}>
      {children}
    </p>
  )
}

function Node({
  title,
  sub,
  glyph,
  active = true,
  className,
}: {
  title: React.ReactNode
  sub?: React.ReactNode
  glyph?: React.ReactNode
  active?: boolean
  className?: string
}) {
  return (
    <div
      className={clsx(
        'flex items-center gap-3 rounded-xl border px-3.5 py-3 transition',
        active ? 'border-white/15 bg-white/[0.06]' : 'border-white/5 bg-white/[0.02] opacity-40',
        className,
      )}
    >
      {glyph && (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm">{glyph}</span>
      )}
      <div className="min-w-0">
        <p className="text-sm font-medium text-white">{title}</p>
        {sub && <p className="text-xs text-white/55">{sub}</p>}
      </div>
    </div>
  )
}

function Arrow({ vertical = false }: { vertical?: boolean }) {
  return (
    <span className={clsx('flex items-center justify-center text-white/35', vertical ? 'py-1' : 'px-1')} aria-hidden>
      {vertical ? '↓' : '→'}
    </span>
  )
}

function Hub({ big, small, className }: { big: React.ReactNode; small?: React.ReactNode; className?: string }) {
  return (
    <div
      className={clsx(
        'mx-auto flex size-36 shrink-0 flex-col items-center justify-center rounded-full text-center sm:size-40',
        'bg-[radial-gradient(circle,oklch(45%_0.1_140/0.7),oklch(25%_0.03_120/0.4)_70%)] ring-1 ring-white/20',
        'shadow-[0_0_60px_oklch(60%_0.14_140/0.35)]',
        className,
      )}
    >
      <div className="font-display text-2xl tracking-tight text-white sm:text-3xl">{big}</div>
      {small && <p className="mt-1 px-4 text-[11px] text-white/60">{small}</p>}
    </div>
  )
}

function Footnote({ children }: { children: React.ReactNode }) {
  return <p className="mt-6 text-center text-[11px] text-white/40">{children}</p>
}

function Placeholder({ label }: { label: string }) {
  return (
    <div className="flex min-h-24 items-center justify-center rounded-xl border border-dashed border-white/20 text-center font-mono text-[10px] uppercase tracking-widest text-white/35">
      {label}
    </div>
  )
}

function KbMark({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/Logos/icon.svg" alt="Kickbord" className={className} />
}

// ─────────────────────────────────────────────────────────────────────────────
// Visuals: Chapter 1, the problems
// ─────────────────────────────────────────────────────────────────────────────

function HiddenVisitors() {
  return (
    <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.1fr_1.3fr]">
      <div>
        <Mono>Paid website traffic</Mono>
        <p className="mt-2 font-display text-6xl tracking-tight">1,000</p>
        <p className="text-sm text-white/60">website visitors</p>
        <div className="mt-4 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1">
          {Array.from({ length: 100 }).map((_, i) => (
            <span key={i} className="aspect-square rounded-[2px] bg-white/25" />
          ))}
        </div>
      </div>

      <div>
        <Mono className="mb-2 text-center">Your website</Mono>
        <div className="rounded-xl border border-white/15 bg-white/[0.04] p-3">
          <div className="mb-3 flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-white/25" />
            <span className="size-2 rounded-full bg-white/25" />
            <span className="size-2 rounded-full bg-white/25" />
            <span className="ml-2 rounded bg-white/10 px-2 py-0.5 text-[10px] text-white/50">yourwebsite.com</span>
          </div>
          <div className="mb-2 h-2 w-3/4 rounded bg-white/20" />
          <div className="mb-4 h-2 w-1/2 rounded bg-white/10" />
          {['Name', 'Phone', 'Email'].map((f) => (
            <div key={f} className="mb-2 rounded-md border border-white/10 px-2 py-1.5 text-[10px] text-white/45">
              {f}
            </div>
          ))}
          <div className={clsx('mt-3 rounded-md py-1.5 text-center text-[11px] font-semibold text-olive-950', ACCENT_BG)}>
            Request an estimate
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <p className="font-display text-4xl">3%</p>
          <div>
            <p className="text-sm font-medium">30 form fills</p>
            <p className="text-xs text-white/55">Known. You get a name and number.</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-white/20 bg-white/[0.08] p-5">
          <p className={clsx('font-display text-6xl', ACCENT)}>97%</p>
          <div>
            <p className="text-lg font-medium">970</p>
            <p className="text-xs text-white/55">anonymous visitors who leave without a trace</p>
          </div>
        </div>
      </div>
      <div className="lg:col-span-3">
        <Footnote>Illustrative. A 3% form-fill rate is a common benchmark; your site may vary.</Footnote>
      </div>
    </div>
  )
}

function WideNet() {
  const highlighted = new Set([3, 9, 16, 22, 30])
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr_1.4fr]">
      <div className="text-center">
        <p className="mb-4 font-display text-3xl">Casting a wide net.</p>
        <Mono className="mb-3">Advertising budget</Mono>
        <div className="mx-auto flex size-28 items-center justify-center rounded-full bg-white/10 font-display text-5xl ring-1 ring-white/20">
          $
        </div>
        <p className="mt-3 text-xs text-white/55">Spend to discover</p>
      </div>
      <div className="space-y-3">
        <Node glyph="f" title="Facebook" sub="Shown to a broad audience" />
        <Node glyph="G" title="Google" sub="Pays per click, not per buyer" />
      </div>
      <div>
        <Mono className="mb-3">A broad audience</Mono>
        <div className="grid grid-cols-8 gap-2.5">
          {Array.from({ length: 32 }).map((_, i) => (
            <span
              key={i}
              className={clsx(
                'flex aspect-square items-center justify-center rounded-full text-[11px]',
                highlighted.has(i) ? clsx(ACCENT_BG, 'text-olive-950') : 'bg-white/10 text-white/40',
              )}
            >
              ●
            </span>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 text-xs text-white/60">
          <span className={clsx('size-2 rounded-full', ACCENT_BG)} /> Homeowners actually in the market
        </p>
      </div>
      <div className="lg:col-span-3">
        <Footnote>Illustrative. The ad platforms get paid whether or not you reach a buyer.</Footnote>
      </div>
    </div>
  )
}

function BrandCard({ eyebrow, line }: { eyebrow: string; line: string }) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center py-10 text-center">
      <Mono className="mb-4">{eyebrow}</Mono>
      <div className="flex items-center gap-4">
        <KbMark className="size-12 invert" />
        <p className="font-display text-6xl tracking-tight sm:text-7xl">Kickbord</p>
      </div>
      <p className="mt-5 max-w-xl text-lg text-white/70">{line}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {['Identify', 'Intent', 'Activate'].map((c) => (
          <span key={c} className="rounded-full bg-white/10 px-4 py-1.5 text-sm text-white/80">
            {c}
          </span>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Visuals: Chapter 2, visitor ID
// ─────────────────────────────────────────────────────────────────────────────

function IdentitySpine() {
  return (
    <div>
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <Mono>Consumer identity database · powering visitor ID</Mono>
          <p className="mt-2 font-display text-7xl tracking-tight">
            314<span className={ACCENT}>M</span>
          </p>
          <p className="text-sm text-white/60">Approximately 314 million US consumers</p>
          <div className="my-4 h-px bg-white/10" />
          <p className="font-display text-3xl">
            13 <span className="font-sans text-sm text-white/60">years of data refinement</span>
          </p>
        </div>
        <div className="flex items-center justify-center gap-2">
          <Node glyph="◱" title="Anonymous" sub="web visit" />
          <Arrow />
          <Hub big={<KbMark className="size-10 invert" />} small="Visitor ID" className="size-28 sm:size-28" />
          <Arrow />
          <Node glyph="◉" title="Matched" sub="identity" />
        </div>
      </div>
      <div className="mt-8 border-t border-white/10 pt-6">
        <p className="mb-5 text-center text-sm text-white/70">Built on three data foundations.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['✋', 'Opt-in', 'People agreed to share their data'],
            ['▤', 'Licensed', 'Sourced from licensed providers'],
            ['✓', 'Verified', 'Cross-checked before it is used'],
          ].map(([g, t, s]) => (
            <Node key={t} glyph={g} title={t} sub={s} />
          ))}
        </div>
      </div>
      <Footnote>Illustrative. Identity depends on a match; not every visitor is identified.</Footnote>
    </div>
  )
}

function TenX() {
  return (
    <div>
      <p className="mb-6 text-center text-sm text-white/60">For every 1,000 website visitors</p>
      <div className="grid items-center gap-6 sm:grid-cols-[1fr_auto_1.3fr]">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-6 text-center">
          <Mono>Traditional form fills</Mono>
          <p className="mt-2 font-display text-6xl">30</p>
          <p className="text-xs text-white/55">opted-in leads (3%)</p>
        </div>
        <span className="text-center text-2xl text-white/40">→</span>
        <div className="rounded-xl border border-white/25 bg-white/[0.08] p-6 text-center">
          <Mono>With Kickbord visitor ID</Mono>
          <p className={clsx('mt-2 font-display text-7xl', ACCENT)}>300–400</p>
          <p className="text-xs text-white/55">potentially matched visitors (30–40%)</p>
        </div>
      </div>
      <div className="mt-8 text-center">
        <p className="font-display text-4xl tracking-tight">10x the identification potential.</p>
        <p className="mt-1 text-white/60">Without generating more traffic.</p>
      </div>
      <Footnote>Illustrative. Match rates vary. Matched visitors are not necessarily opted-in leads.</Footnote>
    </div>
  )
}

function RevealIdentity() {
  return (
    <div>
      <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr_auto_1.2fr]">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-5 text-center">
          <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-white/10 text-xl">?</span>
          <p className="text-sm font-medium">Anonymous visitor</p>
          <p className="text-xs text-white/55">Browsed your services page</p>
        </div>
        <Arrow />
        <Hub big={<KbMark className="size-10 invert" />} small="Consumer identity database" />
        <Arrow />
        <div className="rounded-xl border border-white/20 bg-white/[0.07] p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className={clsx('flex size-9 items-center justify-center rounded-full text-xs font-bold text-olive-950', ACCENT_BG)}>
              AS
            </span>
            <div>
              <p className="text-sm font-medium">Matched consumer</p>
              <p className="text-[11px] text-white/50">Sample profile</p>
            </div>
            <span className={clsx('ml-auto text-sm', ACCENT)}>✓</span>
          </div>
          {[
            ['Name', 'Alex Smith'],
            ['Email', 'alex@example.com'],
            ['Phone', '(202) 555-0147'],
            ['Address', '123 Redline Street'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between border-t border-white/10 py-2 text-xs">
              <span className="text-white/50">{k}</span>
              <span>{v}</span>
            </div>
          ))}
        </div>
      </div>
      <Footnote>Fictional person and contact details. Available attributes depend on the match.</Footnote>
    </div>
  )
}

function RecordsCurrent() {
  const steps = [
    ['01 · Old address', '⌂', '123 Redline Street', 'Previous record'],
    ['02 · Consumer moves', '⇢', '321 Greenline Road', 'Alex Smith, fictional'],
    ['03 · Change of address check', '▦', 'USPS National Change of Address', 'Checked monthly'],
  ]
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Mono>Identity maintenance</Mono>
        <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] text-white/70">Active, not static</span>
      </div>
      <div className="grid items-stretch gap-3 lg:grid-cols-4">
        {steps.map(([label, g, title, sub]) => (
          <div key={label} className="rounded-xl border border-white/10 bg-white/[0.04] p-5 text-center">
            <Mono className="mb-3">{label}</Mono>
            <span className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-white/10 text-xl">{g}</span>
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xs text-white/55">{sub}</p>
          </div>
        ))}
        <div className="rounded-xl border border-white/25 bg-white/[0.08] p-5">
          <Mono className="mb-3">04 · Identity updated</Mono>
          <p className="text-sm font-medium">Alex Smith <span className={ACCENT}>✓</span></p>
          <p className="mt-2 text-xs text-white/40 line-through">123 Redline Street</p>
          <p className="text-xs">321 Greenline Road</p>
          <p className={clsx('mt-3 text-[11px]', ACCENT)}>Record updated</p>
        </div>
      </div>
      <Footnote>Illustrative address maintenance flow. Fictional person and addresses.</Footnote>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Visuals: Chapter 3, in-market data
// ─────────────────────────────────────────────────────────────────────────────

function SignalNetwork() {
  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Mono>Behavioral signal network</Mono>
        <span className="text-[11px] text-white/45">Illustrative signal flow</span>
      </div>
      <div className="grid items-center gap-6 lg:grid-cols-[1.1fr_auto_1fr_auto_1.1fr]">
        <div className="space-y-3">
          <Node glyph="◎" title="Publisher partnerships" sub="Consumer activity across publisher networks" />
          <Node glyph="◈" title="Licensed data providers" sub="Licensed behavioral data feeds" />
        </div>
        <Arrow />
        <div className="text-center">
          <Mono className="mb-3">Daily signal hub</Mono>
          <Hub big="60 billion" small="signals daily" />
        </div>
        <Arrow />
        <div className="space-y-2">
          <Node glyph="✦" title="Contextual reasoning" sub="Reads what the behavior means" />
          <Arrow vertical />
          <Node glyph="▥" title="Consumer identity database" />
          <Arrow vertical />
          <Node glyph="◉" title="Matched people" />
        </div>
      </div>
    </div>
  )
}

function ReadContext() {
  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <Mono>Same topic, different context</Mono>
        <span className="font-display text-2xl">Roofing</span>
      </div>
      <div className="grid items-center gap-6 lg:grid-cols-[1.2fr_auto_1.2fr]">
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs text-white/55">Consumer A</p>
            <Node glyph="⌂" title="Roof styles and inspiration" sub="Design article · exploring a broad topic" />
          </div>
          <div>
            <p className="mb-2 text-xs text-white/55">Consumer B</p>
            <Node glyph="⌂" title="Roof replacement options" sub="Replacement research · comparing providers" />
          </div>
        </div>
        <Hub big="Contextual reasoning" small="Action · Context · Pattern" className="[&>div]:text-xl sm:[&>div]:text-2xl" />
        <div className="space-y-4">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 opacity-70">
            <Mono className="mb-1">A / what the context suggests</Mono>
            <p className="font-display text-2xl">General online activity</p>
            <p className="text-xs text-white/55">Broad browsing alone does not indicate real buying behavior.</p>
          </div>
          <div className="rounded-xl border border-white/25 bg-white/[0.08] p-4">
            <Mono className="mb-1">B / what the context suggests</Mono>
            <p className={clsx('font-display text-2xl', ACCENT)}>Genuine buying behavior</p>
            <p className="text-xs text-white/55">Focused research and provider comparisons suggest stronger buying intent.</p>
          </div>
        </div>
      </div>
      <Footnote>Illustrative. Context suggests intent; it is not a certainty or a guarantee of purchase.</Footnote>
    </div>
  )
}

function MatchPeople() {
  return (
    <div>
      <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto_1.2fr_auto_1fr]">
        <div className="space-y-3">
          <Mono>Buying-behavior signals · roofing</Mono>
          <Node glyph="⌕" title="Roof replacement options" sub="Focused research" />
          <Node glyph="⇄" title="Comparing roofing providers" sub="Provider comparison" />
        </div>
        <Arrow />
        <div className="rounded-2xl border border-white/20 bg-white/[0.05] p-5 text-center">
          <p className="font-display text-3xl">Consumer identity database</p>
          <p className="mb-4 text-xs text-white/55">Cross-references signals with identity records</p>
          <div className="mx-auto max-w-52 rounded-lg border border-white/15 bg-olive-950/60 p-3 text-left">
            <Mono className="mb-2">Identity records</Mono>
            <div className="mb-1.5 h-1.5 rounded bg-white/10" />
            <div className={clsx('mb-1.5 rounded px-2 py-1 text-[11px] font-semibold text-olive-950', ACCENT_BG)}>Linked record</div>
            <div className="h-1.5 rounded bg-white/10" />
          </div>
        </div>
        <Arrow />
        <div className="space-y-3">
          <Mono>Signals connected to people</Mono>
          <Node glyph="◉" title="Matched identity" sub="Signal linked to a consumer profile" />
          <Node glyph="⛓" title="Behavior connected" sub="Relevant actions tied to that profile" />
          <Node glyph="◆" title="Greater in-market confidence" sub="Stronger sign this person is shopping" />
        </div>
      </div>
      <Footnote>Illustrative. Matches depend on available data. In-market confidence is not a purchase guarantee.</Footnote>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Visuals: Chapter 4, activation
// ─────────────────────────────────────────────────────────────────────────────

const DIGITAL = [
  ['f', 'Facebook', 'Mobile advertising'],
  ['◐', 'Instagram', 'Mobile advertising'],
  ['G', 'Google', 'Search'],
  ['▶', 'YouTube', 'Video'],
]
const EXTENDED = [
  ['▭', 'Programmatic display', 'Desktop and mobile sites'],
  ['▣', 'Connected TV', 'Streaming television'],
  ['✉', 'Direct outreach', 'Mail, email and follow-up'],
]

function Channels({ mode }: { mode: 'audience' | 'digital' | 'extended' }) {
  return (
    <div>
      <div className="grid items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
        <div className="space-y-3">
          {DIGITAL.map(([g, t, s]) => (
            <Node key={t} glyph={g} title={t} sub={s} active={mode !== 'audience'} />
          ))}
        </div>
        <div className="text-center">
          <Hub big="●●●" small="Identified audience" className="[&>div]:text-xl" />
          <p className="mt-3 text-xs text-white/55">In-market people in your service area</p>
        </div>
        <div className="space-y-3">
          {EXTENDED.map(([g, t, s]) => (
            <Node key={t} glyph={g} title={t} sub={s} active={mode === 'extended'} />
          ))}
        </div>
      </div>
      <Footnote>Illustrative. Activation depends on eligibility, permissions and supported connections.</Footnote>
    </div>
  )
}

const STAGES = [
  {
    key: 'Cold',
    qual: 'In-market, no observed brand engagement.',
    ads: 'Educational content and brand awareness.',
    flow: 'Add to an awareness ad audience.',
    goal: 'Introduce your business.',
  },
  {
    key: 'Warm',
    qual: 'In-market, visited your website or engaged with an ad.',
    ads: 'Testimonials, reviews, case studies and what sets you apart.',
    flow: 'Route into consideration-focused ad audiences.',
    goal: 'Build trust and nurture interest.',
  },
  {
    key: 'Hot',
    qual: 'Repeat visits, viewed pricing or service pages.',
    ads: 'Clear offers, financing and a simple call to request an estimate.',
    flow: 'Alert your team and start follow-up.',
    goal: 'Get the estimate request.',
  },
  {
    key: 'Converted',
    qual: 'Became a customer.',
    ads: 'Review requests, referral asks and seasonal reminders.',
    flow: 'Move into your CRM and exclude from prospecting ads.',
    goal: 'Earn reviews and repeat work.',
  },
]

function StageEngine() {
  const [active, setActive] = useState(1)
  const s = STAGES[active]
  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {STAGES.map((st, i) => (
          <button
            key={st.key}
            onClick={() => setActive(i)}
            className={clsx(
              'rounded-xl border px-2 py-3 text-center transition',
              i === active ? 'border-white/30 bg-white/10' : 'border-transparent hover:bg-white/5',
            )}
          >
            <Mono className={clsx('mb-2', i === active && 'text-white/80')}>{st.key}</Mono>
            <span
              className={clsx(
                'mx-auto flex size-8 items-center justify-center rounded-full text-xs',
                i === active ? clsx(ACCENT_BG, 'text-olive-950') : 'bg-white/10 text-white/60',
              )}
            >
              {i + 1}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-center text-[11px] text-white/45">People can enter at different stages, or move back, as their behavior changes. Tap a stage.</p>
      <div className="mt-5 grid gap-4 rounded-xl border border-white/10 bg-white/[0.04] p-5 sm:grid-cols-4">
        {[
          ['Audience', s.qual],
          ['Ad strategy', s.ads],
          ['Workflow action', s.flow],
          ['Objective', s.goal],
        ].map(([k, v]) => (
          <div key={k}>
            <Mono className="mb-1.5">{k}</Mono>
            <p className="text-sm text-white/85">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-7 text-center font-display text-2xl leading-snug sm:text-3xl">
        <p>Data tells you who to target.</p>
        <p>Lists tell you who to prioritize.</p>
        <p className={ACCENT}>Workflows automate what happens next.</p>
      </div>
      <Footnote>Illustrative journey. Workflows need setup. No automatic budget changes or guaranteed results.</Footnote>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Visuals: Chapter 5, the new way
// ─────────────────────────────────────────────────────────────────────────────

function OrderOfOps({ showNew }: { showNew: boolean }) {
  const oldWay = [
    ['$', 'Budget'],
    ['▦', 'Ad platforms'],
    ['●●●', 'Broad audience'],
    ['?', 'Potential customers', 'Gradually discovered'],
  ]
  const newWay = [
    ['◉', 'Identify in-market audience'],
    ['↕', 'Prioritize audience and spend', 'Based on engagement with your brand'],
    ['▦', 'Deploy budget across the right channels'],
  ]
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
        <div className="mb-4 flex justify-between">
          <Mono>The old way</Mono>
          <Mono>Budget first</Mono>
        </div>
        <ol className="space-y-2">
          {oldWay.map(([g, t, s], i) => (
            <li key={t} className="flex items-center gap-3">
              <span className="w-6 font-mono text-[10px] text-white/40">0{i + 1}</span>
              <Node glyph={g} title={t} sub={s} className="flex-1" />
            </li>
          ))}
        </ol>
      </div>
      <div
        className={clsx(
          'rounded-xl border p-5 transition',
          showNew ? 'border-white/25 bg-white/[0.08]' : 'border-white/5 opacity-25',
        )}
      >
        <div className="mb-4 flex justify-between">
          <Mono className={ACCENT}>The Kickbord way</Mono>
          <Mono>Audience first</Mono>
        </div>
        <ol className="space-y-2">
          {newWay.map(([g, t, s], i) => (
            <li key={t} className="flex items-center gap-3">
              <span className="w-6 font-mono text-[10px] text-white/40">0{i + 1}</span>
              <Node glyph={g} title={t} sub={s} className="flex-1" />
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Visuals: Chapter 6, your business
// ─────────────────────────────────────────────────────────────────────────────

function YourNumbers() {
  const [visitors, setVisitors] = useState(1000)
  const formFills = Math.round(visitors * 0.03)
  const low = Math.round(visitors * 0.3)
  const high = Math.round(visitors * 0.4)
  return (
    <div>
      <label className="block">
        <Mono className="mb-2">Your monthly website visitors</Mono>
        <div className="flex items-center gap-4">
          <input
            type="range"
            min={200}
            max={10000}
            step={100}
            value={visitors}
            onChange={(e) => setVisitors(Number(e.target.value))}
            className="w-full accent-[oklch(82%_0.15_135)]"
          />
          <span className="w-24 text-right font-display text-4xl">{visitors.toLocaleString()}</span>
        </div>
        <p className="mt-1 text-xs text-white/50">
          Not sure? Ask us, or check your website dashboard. We can pull this for you.
        </p>
      </label>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-6 text-center">
          <Mono>Leads from form fills today</Mono>
          <p className="mt-2 font-display text-6xl">{formFills.toLocaleString()}</p>
          <p className="text-xs text-white/55">at a typical 3% form-fill rate</p>
        </div>
        <div className="rounded-xl border border-white/25 bg-white/[0.08] p-6 text-center">
          <Mono>Visitors we could potentially identify</Mono>
          <p className={clsx('mt-2 font-display text-6xl', ACCENT)}>
            {low.toLocaleString()}–{high.toLocaleString()}
          </p>
          <p className="text-xs text-white/55">at a 30–40% match rate</p>
        </div>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Placeholder label="Your service area map" />
        <Placeholder label="In-market homeowners near you" />
        <Placeholder label="Your launch plan" />
      </div>
      <Footnote>Estimates only. Actual match rates vary by traffic, area and data availability.</Footnote>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Deck content
// ─────────────────────────────────────────────────────────────────────────────

interface Step {
  label: string
  eyebrow: string
  headline: React.ReactNode
  sub: string
  visual: React.ReactNode
}
interface Chapter {
  label: string
  steps: Step[]
}

const CHAPTERS: Chapter[] = [
  {
    label: 'The problems',
    steps: [
      {
        label: 'The hidden 97%',
        eyebrow: 'Problem 01 · Website visitor identification',
        headline: 'You don’t know who’s visiting your website.',
        sub: 'You’re already paying for the traffic, but only a small percentage ever fill out a form.',
        visual: <HiddenVisitors />,
      },
      {
        label: 'Spend to discover',
        eyebrow: 'Problem 02 · Audience discovery',
        headline: 'You don’t know who’s actively in the market.',
        sub: 'Most of your ad budget goes to finding out who might be a customer.',
        visual: <WideNet />,
      },
      {
        label: 'A better way',
        eyebrow: 'Introducing',
        headline: 'Know who they are. Understand what they want.',
        sub: 'Then reach them where they already are.',
        visual: <BrandCard eyebrow="Audience first" line="A new way to win customers." />,
      },
    ],
  },
  {
    label: 'Visitor ID',
    steps: [
      {
        label: 'The identity database',
        eyebrow: 'Solution 01 · Visitor ID',
        headline: 'Identify more of the traffic you’re already generating.',
        sub: 'Powered by a consumer identity database covering most US adults.',
        visual: <IdentitySpine />,
      },
      {
        label: 'Resolve a visitor',
        eyebrow: 'Solution 01 · Visitor ID',
        headline: 'Same traffic. Ten times the people.',
        sub: 'Match anonymous visitors to real households instead of waiting for a form fill.',
        visual: <TenX />,
      },
      {
        label: 'Reveal identity',
        eyebrow: 'Solution 01 · Visitor ID',
        headline: 'From anonymous visit to a real person.',
        sub: 'See who was on your site so your team and your ads can follow up.',
        visual: <RevealIdentity />,
      },
      {
        label: 'Keep records current',
        eyebrow: 'Solution 01 · Visitor ID',
        headline: 'People move. Our data keeps up.',
        sub: 'Monthly address checks keep your lists grounded in current data.',
        visual: <RecordsCurrent />,
      },
    ],
  },
  {
    label: 'In-market data',
    steps: [
      {
        label: 'The signal network',
        eyebrow: 'Solution 02 · In-market data',
        headline: 'Know who’s in the market before you advertise.',
        sub: 'Billions of behavioral signals turned into identifiable, in-market audiences.',
        visual: <SignalNetwork />,
      },
      {
        label: 'Read the context',
        eyebrow: 'Solution 02 · In-market data',
        headline: 'From billions of signals to in-market people.',
        sub: 'Context separates genuine buying behavior from general browsing.',
        visual: <ReadContext />,
      },
      {
        label: 'Match to people',
        eyebrow: 'Solution 02 · In-market data',
        headline: 'Connect buying behavior to real people.',
        sub: 'Buying signals are cross-referenced against the consumer identity database.',
        visual: <MatchPeople />,
      },
    ],
  },
  {
    label: 'Activation',
    steps: [
      {
        label: 'Start with an audience',
        eyebrow: 'Beyond the data · Activation',
        headline: 'Don’t just find your audience. Reach them.',
        sub: 'Start with the people who are actually shopping for what you do.',
        visual: <Channels mode="audience" />,
      },
      {
        label: 'Activate digital channels',
        eyebrow: 'Beyond the data · Activation',
        headline: 'Don’t just find your audience. Reach them.',
        sub: 'Send that audience straight to the ad platforms you already use.',
        visual: <Channels mode="digital" />,
      },
      {
        label: 'Extend your reach',
        eyebrow: 'Beyond the data · Activation',
        headline: 'Don’t just find your audience. Reach them.',
        sub: 'Go further with display, streaming TV and direct outreach.',
        visual: <Channels mode="extended" />,
      },
      {
        label: 'The audience engine',
        eyebrow: 'The Kickbord audience engine',
        headline: 'Different behavior. Different strategy.',
        sub: 'Your marketing adapts as people interact with your business.',
        visual: <StageEngine />,
      },
    ],
  },
  {
    label: 'The new way',
    steps: [
      {
        label: 'The starting point',
        eyebrow: 'Change the order of operations',
        headline: (
          <>
            Spend to find. <span className="text-olive-400">→</span>{' '}
            <span className="text-olive-400">Find. Then spend.</span>
          </>
        ),
        sub: 'Most businesses spend first and hope the right people see it.',
        visual: <OrderOfOps showNew={false} />,
      },
      {
        label: 'Find, then spend',
        eyebrow: 'Change the order of operations',
        headline: (
          <>
            Spend to find. <span className="text-olive-400">→</span>{' '}
            <span className="text-[oklch(48%_0.09_145)]">Find. Then spend.</span>
          </>
        ),
        sub: 'Find your in-market audience first. Then put your budget to work.',
        visual: <OrderOfOps showNew />,
      },
      {
        label: 'Audience first',
        eyebrow: 'Change the order of operations',
        headline: (
          <>
            Spend to find. <span className="text-olive-400">→</span>{' '}
            <span className="text-[oklch(48%_0.09_145)]">Find. Then spend.</span>
          </>
        ),
        sub: 'Identity, intent and activation, working together.',
        visual: <BrandCard eyebrow="Audience first" line="Know who they are. Understand what they want. Reach them where they are." />,
      },
    ],
  },
  {
    label: 'Your business',
    steps: [
      {
        label: 'Your numbers',
        eyebrow: 'Your business',
        headline: 'What this could look like for you.',
        sub: 'Move the slider to your monthly website visitors.',
        visual: <YourNumbers />,
      },
    ],
  },
]

const FLAT = CHAPTERS.flatMap((c, ci) => c.steps.map((s, si) => ({ ...s, ci, si })))

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default function PresentationPage() {
  const [idx, setIdx] = useState(0)
  const [present, setPresent] = useState(false)
  const [menu, setMenu] = useState(false)
  const cur = FLAT[idx]
  const chapter = CHAPTERS[cur.ci]
  const pad = (n: number) => String(n).padStart(2, '0')

  const go = useCallback((n: number) => setIdx(Math.max(0, Math.min(FLAT.length - 1, n))), [])
  const jumpChapter = (ci: number) => go(FLAT.findIndex((s) => s.ci === ci))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        go(idx + 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        go(idx - 1)
      } else if (e.key === 'Escape') {
        setMenu(false)
        setPresent(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, go])

  const stepsInChapter = useMemo(() => FLAT.filter((s) => s.ci === cur.ci), [cur.ci])

  return (
    <div className="min-h-screen bg-olive-100 pb-24 font-sans text-olive-950">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-olive-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <a href="/" className="flex items-center gap-2">
            <KbMark className="size-7" />
            <span className="font-display text-2xl tracking-tight">Kickbord</span>
          </a>
          <span className="hidden h-5 w-px bg-olive-200 sm:block" />
          <span className="hidden font-mono text-[10px] font-semibold uppercase tracking-widest text-olive-500 sm:block">
            Audience platform
          </span>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setMenu(true)}
              aria-label="All slides"
              className="flex size-9 items-center justify-center rounded-lg bg-olive-100 text-olive-700 hover:bg-olive-200"
            >
              ☰
            </button>
            <button
              onClick={() => {
                setPresent((p) => !p)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="rounded-lg bg-olive-950 px-4 py-2 text-sm font-medium text-white hover:bg-olive-800"
            >
              {present ? '✕  Exit presentation' : '▶  Present'}
            </button>
          </div>
        </div>
        {/* Chapter tabs */}
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
          {CHAPTERS.map((c, ci) => (
            <button
              key={c.label}
              onClick={() => jumpChapter(ci)}
              className={clsx(
                'shrink-0 border-b-2 px-3 py-2.5 text-sm transition',
                ci === cur.ci ? 'border-olive-950 font-medium text-olive-950' : 'border-transparent text-olive-500 hover:text-olive-800',
              )}
            >
              <span className="mr-1.5 font-mono text-[10px] text-olive-400">{pad(ci + 1)}</span>
              {c.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Hero, hidden in present mode */}
      {!present && (
        <section className="bg-olive-950 bg-[radial-gradient(ellipse_at_top,oklch(40%_0.09_140/0.6),transparent_60%)] text-white">
          <div className="mx-auto max-w-4xl px-6 py-16 text-center sm:py-20">
            <span className="inline-flex rounded-full border border-white/15 px-4 py-1 font-mono text-[10px] uppercase tracking-widest text-white/60">
              Kickbord · Audience first
            </span>
            <h1 className="mt-6 font-display text-5xl tracking-tight sm:text-7xl">A new way to win customers.</h1>
            <p className="mt-5 text-lg text-white/70">Know who they are. Understand what they want. Reach them where they are.</p>
            <button
              onClick={() => document.getElementById('deck')?.scrollIntoView({ behavior: 'smooth' })}
              className="mt-8 text-sm text-white/60 hover:text-white"
            >
              See the difference ↓
            </button>
            <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-white/55">
              <span>◎ Identify</span>
              <span>✦ Intent</span>
              <span>➚ Activation</span>
            </div>
          </div>
        </section>
      )}

      {/* Slide card */}
      <main id="deck" className="mx-auto max-w-6xl scroll-mt-28 px-4 pt-6 sm:px-6 sm:pt-8">
        <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-olive-200 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-olive-500">{cur.eyebrow}</p>
            <p className="shrink-0 whitespace-nowrap font-mono text-[10px] text-olive-400">
              {pad(cur.ci + 1)} / {pad(CHAPTERS.length)}
            </p>
          </div>
          <h2 className="mt-3 font-display text-3xl tracking-tight sm:text-5xl">{cur.headline}</h2>
          <p className="mt-2 text-olive-700">{cur.sub}</p>

          <div key={idx} className={clsx(PANEL, 'mt-6 p-5 sm:p-8 animate-[fadeIn_.35s_ease]')}>
            {cur.visual}
          </div>

          {/* Step pills */}
          {stepsInChapter.length > 1 && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {stepsInChapter.map((s) => {
                const flatIdx = FLAT.indexOf(s)
                return (
                  <button
                    key={s.label}
                    onClick={() => go(flatIdx)}
                    className={clsx(
                      'rounded-lg px-3 py-1.5 text-xs transition',
                      flatIdx === idx ? 'bg-olive-200 font-medium text-olive-950' : 'text-olive-500 hover:bg-olive-100',
                    )}
                  >
                    <span className="mr-1 font-mono text-[10px] text-olive-400">{pad(s.si + 1)}</span>
                    {s.label}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </main>

      {/* Bottom bar */}
      <footer className="fixed inset-x-0 bottom-0 z-30 border-t border-olive-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-olive-400 sm:block">
            Kickbord · {chapter.label}
          </span>
          <span className="flex-1 truncate text-center text-sm text-olive-700">{cur.label}</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => go(idx - 1)}
              disabled={idx === 0}
              aria-label="Previous"
              className="flex size-9 items-center justify-center rounded-lg bg-olive-100 text-olive-800 disabled:opacity-30"
            >
              ←
            </button>
            <span className="w-14 text-center font-mono text-xs text-olive-500">
              {pad(idx + 1)} / {pad(FLAT.length)}
            </span>
            <button
              onClick={() => go(idx + 1)}
              disabled={idx === FLAT.length - 1}
              aria-label="Next"
              className="flex size-9 items-center justify-center rounded-lg bg-olive-950 text-white disabled:opacity-30"
            >
              →
            </button>
          </div>
        </div>
      </footer>

      {/* Jump menu */}
      {menu && (
        <div className="fixed inset-0 z-40 flex items-start justify-center bg-olive-950/60 p-4 pt-20" onClick={() => setMenu(false)}>
          <div className="max-h-[75vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
            {CHAPTERS.map((c, ci) => (
              <div key={c.label} className="mb-4">
                <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-olive-500">
                  {pad(ci + 1)} · {c.label}
                </p>
                {c.steps.map((s) => {
                  const f = FLAT.findIndex((x) => x.ci === ci && x.label === s.label)
                  return (
                    <button
                      key={s.label}
                      onClick={() => {
                        go(f)
                        setMenu(false)
                      }}
                      className={clsx(
                        'block w-full rounded-lg px-3 py-2 text-left text-sm',
                        f === idx ? 'bg-olive-100 font-medium' : 'hover:bg-olive-50',
                      )}
                    >
                      {s.label}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>
    </div>
  )
}
