import { Button, Card } from 'konsta/react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import FeatureMarquee from '../components/FeatureMarquee'
import { useDemo } from '../contexts/DemoContext'

const values = [
  {
    title: 'Built in the field',
    body: 'Every feature is informed by real crane companies. No assumptions, no theory.',
  },
  {
    title: 'We grow with you',
    body: 'Start small with what you need today, or run the full platform from day one — we flip features on as you’re ready. Add or drop as your operation changes.',
  },
]

export default function About() {
  const { open: openDemo } = useDemo()
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-24 pb-10 sm:pt-28 sm:pb-12">

        <div className="relative max-w-6xl mx-auto px-6 sm:px-8">

          <motion.h1
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease: [0.19, 1, 0.22, 1] }}
            className="max-w-[18ch] text-5xl sm:text-7xl md:text-8xl font-bold tracking-[-0.04em] leading-[1.12] text-white text-balance"
          >
            Software written by people who actually{' '}
            <span
              style={{ fontFamily: 'var(--font-accent)', letterSpacing: '0.005em' }}
              className="font-semibold text-[var(--color-yellow)]"
            >
              Run Cranes.
            </span>
          </motion.h1>

          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.19, 1, 0.22, 1] }}
            className="mt-7 text-lg text-white/60 max-w-2xl leading-relaxed"
          >
            Built with trusted field experts, for crane companies. A
            platform built around how a crane company actually runs
            &mdash; not bolted onto generic field-service tools that were
            never made for the industry.
          </motion.p>
        </div>
      </section>

      <FeatureMarquee />

      {/* MISSION */}
      <section className="relative border-t border-white/5 py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.05] text-white text-balance mb-5">
              Why we&rsquo;re building it.
            </h2>
            <div className="space-y-5 text-white/70 leading-relaxed text-lg">
              <p>
                Crane companies move the country forward. Bridges,
                hospitals, data centers, wind farms. None of it goes up
                without a crane on site. The people running these
                businesses need a solution that can handle the flexibility,
                complexity, and specialization of the crane industry.
              </p>
              <p>
                We&rsquo;re building the{' '}
                <Link to="/crane-rental-software" className="text-white underline underline-offset-4 hover:text-[var(--color-yellow)]">operating system for crane rental</Link>:
                one platform for{' '}
                <Link to="/crane-dispatch-software" className="text-white underline underline-offset-4 hover:text-[var(--color-yellow)]">dispatch</Link>,
                equipment,{' '}
                <Link to="/crane-inspection-software" className="text-white underline underline-offset-4 hover:text-[var(--color-yellow)]">inspections</Link>,
                billing, and the whole crew &mdash; from the admin to the foreman to
                the operator on shift.
              </p>
              <p className="text-white/90">
                The goal is simple: make the best crane companies in the
                country run sharper, safer, and more profitably.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VALUES */}
      <section className="relative border-t border-white/5 py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="mb-5 max-w-xl">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
              Principles we don&rsquo;t bend on.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {values.map((v) => (
              <Card component="article" contentWrapPadding="p-6 sm:p-8"
                key={v.title}
                className="border-t border-white/20 pt-4 pb-2 sm:pr-8"
              >
                <h3 className="text-xl font-semibold text-white tracking-tight">
                  {v.title}
                </h3>
                <p className="mt-2 text-sm text-white/55 leading-relaxed">
                  {v.body}
                </p>
                {v.title === 'We grow with you' && (
                  <Link
                    to="/features"
                    className="mt-3 inline-flex min-h-8 items-center text-sm font-medium text-[var(--color-yellow)] hover:text-white transition-colors"
                  >
                    See all features
                  </Link>
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative border-t border-white/5 py-10 sm:py-12 overflow-hidden">
        <div className="relative max-w-3xl mx-auto px-6 sm:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
            Want to see it running?
          </h2>
          <p className="mt-5 text-white/60 max-w-xl mx-auto">
            Book a platform walkthrough and we&rsquo;ll walk you through Boomline on
            real crane company workflows.
          </p>
          <div className="mt-7 flex items-center justify-center gap-3 flex-wrap">
            <Button type="button" inline rounded onClick={openDemo} className="booking-action">
                Book a demo
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Button>
            <Link
              to="/"
              className="secondary-action"
            >
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
