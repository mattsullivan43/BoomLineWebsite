import { Button, Card } from 'konsta/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import FeatureMarquee from './FeatureMarquee'
import LiveProductShowcase, { type ShowcaseStart } from './LiveProductShowcase'
import { useDemo } from '../contexts/DemoContext'

// Shared layout for keyword landing pages (/crane-dispatch-software, …).
// Each page passes its content; structure and styling live here so every
// page stays consistent with Home/Features.

export type SolutionContent = {
  /** Page name, shown as the last breadcrumb item. Left off when not set. */
  name?: string
  h1: string
  h1Accent: string
  intro: ReactNode[]
  /** Show the live product demo; optionally open it on a specific pane. */
  showcase?: boolean | ShowcaseStart
  features: {

    heading: string
    intro?: string
    items: { title: string; body: string }[]
  }
  steps: {

    heading: string
    items: { title: string; body: string }[]
  }
  comparison?: {

    heading: string
    intro: string[]
    columns: [string, string]
    rows: { label: string; before: string; after: string }[]
  }
  /** Comparison against other products. The first column is Boomline. */
  competitors?: {
    heading: string
    intro: string
    columns: string[]
    rows: { label: string; cells: string[] }[]
    note?: string
  }
  related: {

    heading: string
    items: { title: string; body: string; to: string }[]
  }
  faqs: { q: string; a: string }[]
  cta: { heading: string; body: string }
}

// Shown first in "Connected to the rest of your operation" on every service page.
const platformCard = {
  title: 'Complete crane rental software',
  body: 'Dispatch, field tickets, maintenance, inspections, certifications and billing in one platform.',
  to: '/crane-rental-software',
}

const textLink = 'text-white underline underline-offset-4 hover:text-[var(--color-yellow)]'

/** Inline link to the /crane-rental-software overview, for page copy. */
export function PlatformLink({ children }: { children: ReactNode }) {
  return (
    <Link to="/crane-rental-software" className={textLink}>
      {children}
    </Link>
  )
}


const accentStyle = { fontFamily: 'var(--font-accent)', letterSpacing: '0.005em' }
const accentClass =
  'font-semibold text-[var(--color-yellow)]'

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
  )
}

export default function SolutionPage({ content: c }: { content: SolutionContent }) {
  const { open: openDemo } = useDemo()

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <>
      {/* HERO */}
      <section className="relative pt-36 sm:pt-44 pb-20 sm:pb-24 overflow-hidden">
        <nav aria-label="Breadcrumb" className="relative max-w-6xl mx-auto px-6 sm:px-8 mb-6 text-sm text-white/50">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li><Link to="/" className="hover:text-white">Home</Link></li>
            <li aria-hidden="true">›</li>
            <li><Link to="/crane-rental-software" className="hover:text-white">Crane Rental Software</Link></li>
            {c.name && (
              <>
                <li aria-hidden="true">›</li>
                <li aria-current="page" className="text-white/75">{c.name}</li>
              </>
            )}
          </ol>
        </nav>
        <div className="relative max-w-6xl mx-auto px-6 sm:px-8 lg:grid lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-x-12">
          <h1 className="lg:col-start-1 lg:row-start-1 max-w-[18ch] text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.04em] leading-[1.05] text-white text-balance">
            {c.h1}{' '}
            <span style={accentStyle} className={accentClass}>
              {c.h1Accent}
            </span>
          </h1>
          <div className="lg:col-start-2 lg:row-start-1 lg:border-l lg:border-white/15 lg:pl-9">
          {c.intro.map((p, i) => (
            <p
              key={i}
              className={
                i === 0
                  ? 'mt-7 lg:mt-0 text-lg text-white/70 max-w-2xl leading-relaxed'
                  : 'mt-4 text-base text-white/50 max-w-2xl leading-relaxed'
              }
            >
              {p}
            </p>
          ))}
          <div className="mt-9 flex flex-wrap items-center justify-start gap-3">
            <Button type="button" inline rounded onClick={openDemo} className="booking-action">
                Book a demo
              <Arrow />
            </Button>
            <Link
              to="/features"
              className="secondary-action"
            >
              See all features
            </Link>
          </div>
          </div>
        </div>

        {c.showcase && (
          <div className="relative max-w-6xl mx-auto px-6 sm:px-8 mt-16 sm:mt-20">
            <LiveProductShowcase start={c.showcase === true ? undefined : c.showcase} />
          </div>
        )}
      </section>

      <FeatureMarquee />

      {/* FEATURES */}
      <section className="relative border-t border-white/5 py-24 sm:py-32">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl mb-12 sm:mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
              {c.features.heading}
            </h2>
            {c.features.intro && (
              <p className="mt-6 text-white/60 leading-relaxed text-lg">{c.features.intro}</p>
            )}
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {c.features.items.map((f) => (
              <Card component="article" contentWrapPadding="p-6"
                key={f.title}
                className="border border-white/10"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-white tracking-tight">{f.title}</h3>
                </div>
                <p className="text-sm text-white/55 leading-relaxed">{f.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* STEPS */}
      <section className="relative border-t border-white/5 py-24 sm:py-32">
        <div className="max-w-6xl mx-auto px-6 sm:px-8 lg:grid lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <div className="max-w-3xl mb-12 sm:mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
              {c.steps.heading}
            </h2>
          </div>
          <ol className="divide-y divide-white/15 border-y border-white/15">
            {c.steps.items.map((s) => (
              <li
                key={s.title}
                className="py-5"
              >
                <h3 className="text-lg font-semibold text-white tracking-tight">{s.title}</h3>
                <p className="mt-1 text-sm text-white/55 leading-relaxed">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* COMPARISON */}
      {c.comparison && (
        <section className="relative border-t border-white/5 py-24 sm:py-32">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-3xl mb-12">
              <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
                {c.comparison.heading}
              </h2>
              {c.comparison.intro.map((p, i) => (
                <p key={i} className="mt-5 text-white/60 leading-relaxed text-lg">{p}</p>
              ))}
            </div>
            <div className="rounded-2xl border border-white/10 overflow-hidden">
              <div className="hidden sm:grid grid-cols-[1fr_1.3fr_1.3fr] bg-white/[0.03] border-b border-white/10 font-medium text-sm">
                <span className="px-5 py-3 text-white/40" />
                <span className="px-5 py-3 text-white/40">{c.comparison.columns[0]}</span>
                <span className="px-5 py-3 text-[var(--color-yellow)]">{c.comparison.columns[1]}</span>
              </div>
              {c.comparison.rows.map((r) => (
                <div
                  key={r.label}
                  className="grid sm:grid-cols-[1fr_1.3fr_1.3fr] border-b border-white/5 last:border-b-0"
                >
                  <span className="px-5 pt-4 sm:py-4 text-sm font-semibold text-white">{r.label}</span>
                  <span className="px-5 pt-1 sm:py-4 text-sm text-white/45">
                    <span className="sm:hidden font-medium text-sm text-white/65 mr-2">
                      {c.comparison!.columns[0]}:
                    </span>
                    {r.before}
                  </span>
                  <span className="px-5 pt-1 pb-4 sm:py-4 text-sm text-white/80">
                    <span className="sm:hidden font-medium text-sm text-[var(--color-yellow)] mr-2">
                      {c.comparison!.columns[1]}:
                    </span>
                    {r.after}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* COMPETITOR COMPARISON */}
      {c.competitors && (
        <section className="relative border-t border-white/5 py-24 sm:py-32">
          <div className="max-w-6xl mx-auto px-6 sm:px-8">
            <div className="max-w-3xl mb-12">
              <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
                {c.competitors.heading}
              </h2>
              <p className="mt-5 text-white/60 leading-relaxed text-lg">{c.competitors.intro}</p>
            </div>
            <div className="rounded-2xl border border-white/10 overflow-hidden">
              <div className="hidden md:grid grid-cols-[1fr_1.3fr_1.3fr_1.3fr] bg-white/[0.03] border-b border-white/10 font-medium text-sm">
                <span className="px-5 py-3" />
                {c.competitors.columns.map((col, i) => (
                  <span key={col} className={i === 0 ? 'px-5 py-3 text-[var(--color-yellow)]' : 'px-5 py-3 text-white/40'}>
                    {col}
                  </span>
                ))}
              </div>
              {c.competitors.rows.map((r) => (
                <div
                  key={r.label}
                  className="grid md:grid-cols-[1fr_1.3fr_1.3fr_1.3fr] border-b border-white/5 pb-4 md:pb-0 last:border-b-0"
                >
                  <span className="px-5 pt-4 md:py-4 text-sm font-semibold text-white">{r.label}</span>
                  {r.cells.map((cell, i) => (
                    <span key={i} className={i === 0 ? 'px-5 pt-1 md:py-4 text-sm text-white/80' : 'px-5 pt-1 md:py-4 text-sm text-white/45'}>
                      <span className={i === 0 ? 'md:hidden font-medium text-[var(--color-yellow)] mr-2' : 'md:hidden font-medium text-white/65 mr-2'}>
                        {c.competitors!.columns[i]}:
                      </span>
                      {cell}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            {c.competitors.note && (
              <p className="mt-4 text-xs text-white/40">{c.competitors.note}</p>
            )}
          </div>
        </section>
      )}

      {/* RELATED */}
      <section className="relative border-t border-white/5 py-24 sm:py-32">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl mb-12">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
              {c.related.heading}
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[platformCard, ...c.related.items].map((r) => (
              <Link
                key={r.title}
                to={r.to}
                className="group relative border-t border-white/20 p-6 hover:border-white/25 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="text-lg font-semibold text-white tracking-tight">{r.title}</h3>
                </div>
                <p className="text-sm text-white/55 leading-relaxed">{r.body}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-yellow)] group-hover:text-white transition-colors">
                  Learn more <Arrow />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="relative border-t border-white/5 py-24 sm:py-32">
        <div className="max-w-3xl mx-auto px-6 sm:px-8">
          <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance mb-10">
            Frequently asked questions
          </h2>
          <div className="divide-y divide-white/10 rounded-3xl bg-[var(--color-bg-2)] px-6">
            {c.faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-left text-lg font-semibold text-white [&::-webkit-details-marker]:hidden">
                  <h3 className="text-lg font-semibold">{f.q}</h3>
                  <span className="mt-1 text-[var(--color-yellow)] transition-transform group-open:rotate-45 text-2xl leading-none">+</span>
                </summary>
                <p className="mt-3 text-white/60 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
        />
      </section>

      {/* CTA */}
      <section className="relative border-t border-white/5 py-24 sm:py-32 overflow-hidden">
        <div className="relative max-w-3xl mx-auto px-6 sm:px-8 text-center">
          <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
            {c.cta.heading}
          </h2>
          <p className="mt-6 text-white/60 leading-relaxed max-w-xl mx-auto">{c.cta.body}</p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" inline rounded onClick={openDemo} className="booking-action">
                Book a demo
              <Arrow />
            </Button>
            <Link
              to="/about"
              className="secondary-action"
            >
              About Boomline
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
