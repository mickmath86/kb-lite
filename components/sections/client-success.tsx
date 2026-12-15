'use client'

import { clsx } from 'clsx/lite'
import { useEffect, useRef, useState } from 'react'
import { ButtonLink } from '../elements/button'
import { Section } from '../elements/section'
import { ArrowNarrowRightIcon } from '../icons/arrow-narrow-right-icon'
import { CheckmarkIcon } from '../icons/checkmark-icon'
import { MapPinIcon } from '../icons/map-pin-icon'
import { SparklesIcon } from '../icons/sparkles-icon'
import { StarIcon } from '../icons/star-icon'

function CountUpNumber({
  target,
  prefix = '',
  suffix = '',
  duration = 700,
  className,
}: {
  target: number
  prefix?: string
  suffix?: string
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(target)
  const hasAnimated = useRef(false)

  useEffect(() => {
    const el = ref.current
    if (!el || hasAnimated.current) return

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    let frameId = 0

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimated.current) return
        hasAnimated.current = true
        observer.disconnect()

        const start = performance.now()
        const startValue = target > 5 ? Math.max(1, Math.floor(target * 0.25)) : 0

        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          setDisplay(Math.round(startValue + (target - startValue) * eased))
          if (progress < 1) {
            frameId = requestAnimationFrame(tick)
          }
        }

        frameId = requestAnimationFrame(tick)
      },
      { threshold: 0.35 },
    )

    observer.observe(el)

    return () => {
      observer.disconnect()
      if (frameId) cancelAnimationFrame(frameId)
    }
  }, [target, duration])

  return (
    <span ref={ref} className={clsx('tabular-nums', className)}>
      {prefix}
      {display}
      {suffix}
    </span>
  )
}

function BeforeAfterSlider({
  baselineSrc,
  currentSrc,
  baselineLabel = 'Baseline',
  currentLabel = 'December',
  caption,
}: {
  baselineSrc: string
  currentSrc: string
  baselineLabel?: string
  currentLabel?: string
  caption: string
}) {
  const [position, setPosition] = useState(50)

  return (
    <figure className="flex flex-col gap-2">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-olive-950/5 ring-1 ring-olive-950/10 select-none dark:bg-white/5 dark:ring-white/10">
        <img
          src={currentSrc}
          alt={`${currentLabel} Google Maps rank grid`}
          className="absolute inset-0 size-full object-cover"
          draggable={false}
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={baselineSrc}
            alt={`${baselineLabel} Google Maps rank grid`}
            className="absolute inset-0 size-full object-cover"
            draggable={false}
          />
        </div>

        <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-olive-950/75 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-xs">
          {baselineLabel}
        </span>
        <span className="pointer-events-none absolute top-2.5 right-2.5 rounded-full bg-olive-950/75 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-xs">
          {currentLabel}
        </span>

        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-sm"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 left-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-olive-950 shadow-md ring-1 ring-olive-950/15">
            <span className="text-xs font-semibold leading-none" aria-hidden="true">
              ↔
            </span>
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label={`Compare ${baselineLabel} and ${currentLabel} Google Maps rankings`}
          className="absolute inset-0 z-10 size-full cursor-ew-resize opacity-0"
        />
      </div>
      <figcaption className="text-xs/5 text-olive-600 dark:text-olive-400">{caption}</figcaption>
    </figure>
  )
}

const WEEKLY_WORK = [
  'Reply to every review',
  'Publish fresh Google posts',
  'Turn job photos into videos',
  'Track Google Maps rankings and AI assistant visibility',
  'Send a plain-English report',
]

export interface ClientSuccessProps {
  id?: string
  className?: string
  ctaHref?: string
  mapsComparison?: {
    baselineSrc: string
    currentSrc: string
  } | null
}

export function ClientSuccess({
  id = 'client-results',
  className,
  ctaHref = 'https://audit.reviews.kickbord.com/',
  mapsComparison = null,
}: ClientSuccessProps) {
  const isExternalCta = ctaHref.startsWith('http')
  return (
    <Section
      id={id}
      className={className}
      eyebrow={<span className="uppercase tracking-wider">Client results</span>}
      headline="Real contractors. Real numbers. Straight from their Google profiles."
      subheadline="Here's what happened after Kickbord took over the Google profiles for two local trade businesses. The numbers come from their own Google Business Profile reports."
    >
      <div className="flex flex-col gap-6">
        {/* Two client case-study cards */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* CARD 1 — 3CAB ELECTRIC INC. */}
          <article className="flex flex-col justify-between gap-6 rounded-xl bg-olive-950/2.5 p-6 ring-1 ring-olive-950/5 sm:p-8 dark:bg-white/5 dark:ring-white/10">
            <div className="flex flex-col gap-6">
              {/* Header: logo, trade tag, business name, time frame badge */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 shrink-0 items-center justify-center rounded-lg bg-olive-950 px-2.5 py-1.5 ring-1 ring-olive-950/10">
                    <img
                      src="/logos/3cab-logo.webp"
                      alt="3CAB Electric Inc. logo"
                      width={344}
                      height={194}
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs/5 font-medium text-olive-600 dark:text-olive-400">
                      <MapPinIcon className="size-3.5 shrink-0 stroke-olive-500 dark:stroke-olive-400" />
                      <span>Electrician · Pasadena, Glendale &amp; Eagle Rock, CA</span>
                    </p>
                    <h3 className="mt-1 font-sans text-xl/7 font-semibold tracking-tight text-olive-950 dark:text-white">
                      3CAB Electric Inc.
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center rounded-full bg-olive-950/8 px-3 py-1 text-xs/5 font-medium text-olive-800 dark:bg-white/10 dark:text-olive-200">
                  First week
                </span>
              </div>

              {/* Headline number */}
              <div className="border-t border-olive-950/10 pt-5 dark:border-white/10">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <CountUpNumber
                    target={23}
                    className="font-sans text-5xl/none font-bold tracking-tight text-olive-950 sm:text-6xl/none dark:text-white"
                  />
                  <span className="text-base/6 font-medium text-olive-800 dark:text-olive-200">
                    people reached out in the first 4 days
                  </span>
                </div>
                <p className="mt-2.5 text-sm/6 text-olive-700 dark:text-olive-400">
                  That&rsquo;s nearly a 4x increase from baseline in the first week.
                </p>
              </div>

              {/* Supporting stats in small tinted tiles */}
              <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg bg-olive-950/4 p-4 dark:bg-white/5">
                  <dt className="text-xs/5 font-medium text-olive-600 dark:text-olive-400">
                    Direction requests
                  </dt>
                  <dd className="mt-1">
                    <span className="font-sans text-2xl/8 font-semibold tracking-tight tabular-nums text-olive-950 dark:text-white">
                      +650%
                    </span>
                  </dd>
                </div>

                <div className="rounded-lg bg-olive-950/4 p-4 dark:bg-white/5">
                  <dt className="text-xs/5 font-medium text-olive-600 dark:text-olive-400">
                    Website clicks
                  </dt>
                  <dd className="mt-1">
                    <span className="font-sans text-2xl/8 font-semibold tracking-tight tabular-nums text-olive-950 dark:text-white">
                      +150%
                    </span>
                  </dd>
                </div>

                <div className="rounded-lg bg-olive-950/4 p-4 dark:bg-white/5">
                  <dt className="text-xs/5 font-medium text-olive-600 dark:text-olive-400">Calls</dt>
                  <dd className="mt-1">
                    <span className="font-sans text-2xl/8 font-semibold tracking-tight tabular-nums text-olive-950 dark:text-white">
                      +50%
                    </span>
                  </dd>
                </div>

                <div className="rounded-lg bg-olive-950/4 p-4 dark:bg-white/5">
                  <dt className="text-xs/5 font-medium text-olive-600 dark:text-olive-400">
                    Reviews &amp; rating
                  </dt>
                  <dd className="mt-1 flex flex-wrap items-baseline gap-x-2">
                    <span className="font-sans text-2xl/8 font-semibold tracking-tight tabular-nums text-olive-950 dark:text-white">
                      57 reviews
                    </span>
                    <span className="text-xs/5 font-medium text-olive-700 dark:text-olive-300">
                      up from 44 (+30% in 4 days)
                    </span>
                  </dd>
                  <p className="mt-1 flex items-center gap-1 text-xs/5 text-olive-600 dark:text-olive-400">
                    <StarIcon className="size-3.5 shrink-0 stroke-olive-700 dark:stroke-olive-300" />
                    <span>5.0 stars · 192 photos</span>
                  </p>
                </div>
              </dl>

              {/* Optional before/after comparison slider */}
              {mapsComparison && (
                <BeforeAfterSlider
                  baselineSrc={mapsComparison.baselineSrc}
                  currentSrc={mapsComparison.currentSrc}
                  baselineLabel="Baseline"
                  currentLabel="December"
                  caption="Google Maps visibility for 'electrician near me' across their service area."
                />
              )}

              {/* What we did */}
              <div>
                <h4 className="text-xs/5 font-semibold uppercase tracking-wider text-olive-600 dark:text-olive-400">
                  What we did
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm/6 text-olive-800 dark:text-olive-300">
                  <li className="flex gap-2.5">
                    <CheckmarkIcon className="h-lh shrink-0 stroke-olive-700 dark:stroke-olive-300" />
                    <span>
                      Took over their Google profile and replied to every customer review (7 replies
                      in the first 4 days) to show Google the business is active.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <CheckmarkIcon className="h-lh shrink-0 stroke-olive-700 dark:stroke-olive-300" />
                    <span>
                    Updated 3CAB's service area's to a tighter radius to improve local search rankings.
                    </span>
                  </li>
                  <li className="flex gap-2.5">
                    <CheckmarkIcon className="h-lh shrink-0 stroke-olive-700 dark:stroke-olive-300" />
                    <span>
                     Ran a reactivation campaign to bring back dormant customers to leave reviews. 
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Client quote */}
            <figure className="rounded-lg bg-white/70 px-4 py-3.5 ring-1 ring-olive-950/8 dark:bg-white/5 dark:ring-white/10">
              <blockquote className="text-sm/6 text-olive-900 dark:text-olive-100">
                &ldquo;Thank you so much, Mike and Mark! I truly appreciate all your help and
                support in growing my business.&rdquo;
              </blockquote>
              <figcaption className="mt-2 text-xs/5 font-medium text-olive-600 dark:text-olive-400">
                — Juan Cerna, 3CAB Electric Inc.
              </figcaption>
            </figure>
          </article>

          {/* CARD 2 — JOE THE PLUMBER */}
          <article className="flex flex-col justify-between gap-6 rounded-xl bg-olive-950/2.5 p-6 ring-1 ring-olive-950/5 sm:p-8 dark:bg-white/5 dark:ring-white/10">
            <div className="flex flex-col gap-6">
              {/* Header: logo, trade tag, business name, time frame badge */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-11 shrink-0 items-center justify-center rounded-lg bg-olive-950 px-2.5 py-1 ring-1 ring-olive-950/10">
                    <img
                      src="/logos/joe-the-plumber-logo.png"
                      alt="Joe The Plumber logo"
                      width={1536}
                      height={1024}
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs/5 font-medium text-olive-600 dark:text-olive-400">
                      <MapPinIcon className="size-3.5 shrink-0 stroke-olive-500 dark:stroke-olive-400" />
                      <span>Plumber · Dana Point, CA</span>
                    </p>
                    <h3 className="mt-1 font-sans text-xl/7 font-semibold tracking-tight text-olive-950 dark:text-white">
                      Joe The Plumber
                    </h3>
                  </div>
                </div>
                <span className="inline-flex items-center rounded-full bg-olive-950/8 px-3 py-1 text-xs/5 font-medium text-olive-800 dark:bg-white/10 dark:text-olive-200">
                  First month
                </span>
              </div>

              {/* Headline */}
              <div className="border-t border-olive-950/10 pt-5 dark:border-white/10">
                <p className="font-sans text-3xl/tight font-bold tracking-tight text-olive-950 sm:text-4xl/tight dark:text-white">
                  <CountUpNumber target={1} prefix="#" /> on Claude.{' '}
                  <CountUpNumber target={2} prefix="#" /> on ChatGPT.
                </p>
                <p className="mt-2.5 text-sm/6 text-olive-700 dark:text-olive-400">
                  When people ask an AI assistant for a plumber, Joe The Plumber shows up in the
                  answer.
                </p>
              </div>

              {/* AI ranking tiles */}
              <div>
                <h4 className="inline-flex items-center gap-1.5 text-xs/5 font-semibold uppercase tracking-wider text-olive-600 dark:text-olive-400">
                  <SparklesIcon className="size-3.5 shrink-0 stroke-olive-600 dark:stroke-olive-400" />
                  <span>AI assistant rankings</span>
                </h4>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <div className="flex flex-col justify-between gap-2 rounded-lg bg-white/70 p-3.5 ring-1 ring-olive-950/8 dark:bg-white/5 dark:ring-white/10">
                    <p className="text-xs/5 text-olive-700 dark:text-olive-300">
                      &ldquo;plumbing services&rdquo;
                    </p>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-olive-600 dark:text-olive-400">
                        Claude
                      </span>
                      <span className="font-sans text-xl/none font-bold tabular-nums text-olive-950 dark:text-white">
                        #1
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-2 rounded-lg bg-white/70 p-3.5 ring-1 ring-olive-950/8 dark:bg-white/5 dark:ring-white/10">
                    <p className="text-xs/5 text-olive-700 dark:text-olive-300">
                      &ldquo;local plumber&rdquo;
                    </p>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-olive-600 dark:text-olive-400">
                        ChatGPT
                      </span>
                      <span className="font-sans text-xl/none font-bold tabular-nums text-olive-950 dark:text-white">
                        #2
                      </span>
                    </div>
                  </div>

           
                </div>
              </div>

              {/* Supporting stats in small tinted tiles */}
              <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-lg bg-olive-950/4 p-4 dark:bg-white/5">
                 
                  <dd className="mt-1">
                    <span className="font-sans text-2xl/8 font-semibold tracking-tight tabular-nums text-olive-950 dark:text-white">
                      11
                    </span>
                    <p className="mt-0.5 text-xs/5 text-olive-600 dark:text-olive-400">
                       fresh inbound leads from Google since we started (up 167% in first 30 days)
                    </p>
                  </dd>
                </div>

                

                <div className="rounded-lg bg-olive-950/4 p-4 dark:bg-white/5">
                  <dt className="text-xs/5 font-medium text-olive-600 dark:text-olive-400">
                    Google search appearances
                  </dt>
                  <dd className="mt-1 flex items-baseline gap-2">
                    <span className="font-sans text-2xl/8 font-semibold tracking-tight tabular-nums text-olive-950 dark:text-white">
                      72
                    </span>
                    <span className="text-xs/5 text-olive-600 dark:text-olive-400">in 10 days</span>
                  </dd>
                </div>

              
              </dl>

              {/* What we did */}
              <div>
                <h4 className="text-xs/5 font-semibold uppercase tracking-wider text-olive-600 dark:text-olive-400">
                  What we did 
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm/6 text-olive-800 dark:text-olive-300">
                  <li className="flex gap-2.5">
                    <CheckmarkIcon className="h-lh shrink-0 stroke-olive-700 dark:stroke-olive-300" />
                    <span>Auto published replys to current reviews</span>
                  </li>
                  <li className="flex gap-2.5">
                    <CheckmarkIcon className="h-lh shrink-0 stroke-olive-700 dark:stroke-olive-300" />
                    <span>Redesigned Website with new layout and content and included markup schema to make business more easily findable by AI Agents</span>
                  </li>
                  <li className="flex gap-2.5">
                    <CheckmarkIcon className="h-lh shrink-0 stroke-olive-700 dark:stroke-olive-300" />
                    <span>Embedded Review badges, FAQs, H1 tags, and other content to encourage AI Agents to crawl and index the website</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Client quote placeholder */}
           
          </article>
        </div>

        {/* Below the cards: What we do every week */}
        <div className="rounded-xl bg-olive-950/2.5 p-6 ring-1 ring-olive-950/5 sm:p-8 dark:bg-white/5 dark:ring-white/10">
          <h3 className="text-sm/6 font-semibold uppercase tracking-wider text-olive-700 dark:text-olive-300">
            What we do every week
          </h3>
          <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {WEEKLY_WORK.map((item, idx) => (
              <li
                key={item}
                className="flex items-start gap-3 rounded-lg bg-olive-950/4 p-3.5 text-sm/6 text-olive-900 dark:bg-white/5 dark:text-olive-100"
              >
                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-olive-950/10 font-sans text-xs font-semibold tabular-nums text-olive-900 dark:bg-white/10 dark:text-white">
                  {idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* CTA strip */}
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl bg-olive-950/4 p-6 ring-1 ring-olive-950/8 sm:flex-row sm:items-center sm:p-8 dark:bg-white/5 dark:ring-white/10">
          <h3 className="font-display text-2xl/8 tracking-tight text-olive-950 sm:text-3xl/9 dark:text-white">
            Want to see where your business shows up?
          </h3>
          <ButtonLink
            href={ctaHref}
            size="lg"
            className="gap-2"
            {...(isExternalCta ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <span>Book a free visibility check</span>
            <ArrowNarrowRightIcon />
          </ButtonLink>
        </div>

        {/* Footnote */}
        <p className="text-xs/5 text-olive-600 dark:text-olive-400">
          Results vary by market. Figures come from each client&rsquo;s Google Business Profile
          performance data and Kickbord visibility reports, December 2026.
        </p>
      </div>
    </Section>
  )
}
