import { Button } from 'konsta/react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import logo from '../assets/boomline-logo.webp'
import FeatureMarquee from '../components/FeatureMarquee'
import LiveProductShowcase from '../components/LiveProductShowcase'
import { useDemo } from '../contexts/DemoContext'

type HomeFeature = {
  title: string
  body: string
  /** Service page for this module: "Learn more about {label}". */
  link?: { to: string; label: string }
}

const features: HomeFeature[] = [
  {
    title: 'Dispatch & Scheduling',
    body:
      'One board for the day. See crews, cranes, and job sites at a glance — make scheduled adjustments with ease. Dispatch employees with the click of a button.',
    link: { to: '/crane-dispatch-software', label: 'crane dispatch software' },
  },
  {
    title: 'Equipment Management',
    body:
      'Track every asset — maintenance, utilization, and inspections.',
    link: { to: '/crane-maintenance-software', label: 'crane maintenance software' },
  },
  {
    title: 'Daily Inspections',
    body:
      'Daily and monthly on your device — tracked in the field and converted to a PDF document.',
    link: { to: '/crane-inspection-software', label: 'crane inspection software' },
  },
  {
    title: 'Invoicing & Billing',
    body:
      'Generate invoices from a job. Hourly, daily, or project-based.',
    link: { to: '/crane-rental-software#billing', label: 'crane rental billing' },
  },
  {
    title: 'Operator Certifications',
    body:
      'Medical cards, training records, and certifications. Stay updated before anything expires.',
    link: { to: '/crane-certification-tracking', label: 'crane certification tracking' },
  },
]

// One-line descriptions match the "Connected to the rest of your operation"
// cards on the service pages.
const modules = [
  {
    title: 'Dispatch & scheduling',
    anchor: 'crane dispatch software',
    body: 'One board for the day. Dispatch every employee and outside trucking partner at once.',
    to: '/crane-dispatch-software',
  },
  {
    title: 'Equipment management',
    anchor: 'crane maintenance software',
    body: 'Maintenance intervals, work orders, and a full record for every crane.',
    to: '/crane-maintenance-software',
  },
  {
    title: 'Daily inspections',
    anchor: 'crane inspection software',
    body: 'Daily and monthly inspections, tracked in the field and converted to a PDF document.',
    to: '/crane-inspection-software',
  },
  {
    title: 'Operator certifications',
    anchor: 'crane certification tracking',
    body: 'Medical cards, training records, and certifications. Alerts before anything expires.',
    to: '/crane-certification-tracking',
  },
  {
    title: 'Field tickets',
    anchor: 'crane field ticket software',
    body: 'Live digital job tickets with signatures, linked to the job for billing.',
    to: '/crane-field-ticket-software',
  },
  {
    title: 'Invoicing & billing',
    anchor: 'crane rental billing',
    body: 'Hourly, daily, or project-based billing. Invoices generated from job data.',
    to: '/crane-rental-software#billing',
  },
]

const roles = [
  {
    label: 'Company Admin',
    desc: 'Manage the entire company with access to every location.',
    bullets: ['Equipment & financials', 'User management', 'Reports & analytics'],
  },
  {
    label: 'Foreman',
    desc: 'Run the day. Move crews and equipment.',
    bullets: ['Job dispatch', 'Crew assignments', 'Oversee maintenance'],
  },
  {
    label: 'Employee',
    desc: 'See your jobs. File inspections. Clock in.',
    bullets: ['Daily schedule', 'Pre-op checklists', 'Time & paperwork'],
  },
  {
    label: 'Location Admin',
    desc: 'Run one location within a multi-location company.',
    bullets: ['Local crews', 'Location schedule', 'Assigned equipment'],
  },
  {
    label: 'Sales',
    desc: 'Work with customers from the first inquiry through the quote.',
    bullets: ['Incoming inquiries', 'Deal follow-ups', 'Quotes'],
  },
  {
    label: 'Sales Manager',
    desc: 'Oversee the sales team and the work in its pipeline.',
    bullets: ['Team pipeline', 'Quotes', 'Delayed jobs'],
  },
  {
    label: 'Mechanic',
    desc: 'Keep equipment serviced and ready for its next job.',
    bullets: ['Assigned work orders', 'Equipment downtime', 'Service records'],
  },
]

export default function Home() {
  const { open: openDemo } = useDemo()
  const [selectedRole, setSelectedRole] = useState<string | null>(roles[0].label)
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-28 pb-8 sm:pt-32 sm:pb-12">
        <div className="relative max-w-6xl mx-auto px-6 sm:px-8">
          <div className="grid md:grid-cols-12 gap-6 items-center rounded-[2rem] border border-white/10 bg-[var(--color-bg-2)] px-5 py-8 sm:p-10 lg:p-12">
            <div className="md:col-span-7">
              <motion.h1
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.05, ease: [0.19, 1, 0.22, 1] }}
                className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.04em] leading-[1.05] text-white text-balance"
              >
                The operating system for{' '}
                <span
                  style={{ fontFamily: 'var(--font-accent)', letterSpacing: '0.005em' }}
                  className="font-semibold text-[var(--color-yellow)]"
                >
                  Crane Rental.
                </span>
              </motion.h1>

              <motion.p
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.15, ease: [0.19, 1, 0.22, 1] }}
                className="mt-6 text-base sm:text-lg text-white/60 max-w-xl leading-relaxed"
              >
                Built with trusted field experts, for crane companies.
                Dispatch, equipment, inspections, certifications, and more
                &mdash; turn on what you need today, add the rest as you grow.
                Boomline is{' '}
                <Link to="/crane-rental-software" className="text-white underline underline-offset-4 hover:text-[var(--color-yellow)]">crane rental software</Link>{' '}
                built for every part of the operation.
              </motion.p>

              <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.25, ease: [0.19, 1, 0.22, 1] }}
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                <Button type="button" inline rounded onClick={openDemo} className="booking-action">
                Book a demo
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </Button>
                <a
                  href="#features"
                  className="secondary-action"
                >
                  See the platform
                </a>
              </motion.div>

            </div>

            <motion.div
              initial={false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.19, 1, 0.22, 1] }}
              className="md:col-span-5 flex justify-center md:justify-end"
            >
              <div className="relative w-full max-w-[260px] sm:max-w-[340px] md:max-w-[440px]">
                <img
                  src={logo}
                  alt="Boomline"
                  width={597}
                  height={600}
                  fetchPriority="high"
                  className="relative w-full h-auto"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <FeatureMarquee />

      {/* PROBLEM */}
      <section className="relative border-t border-white/5 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="mb-6 sm:mb-8 md:grid md:grid-cols-[1.2fr_1fr] md:gap-x-16">
            <h2 className="md:row-span-2 text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
              Generic field-service software wasn&rsquo;t built for{' '}
              <span
                style={{ fontFamily: 'var(--font-accent)', letterSpacing: '0.005em' }}
                className="font-semibold text-[var(--color-yellow)]"
              >
                This Industry.
              </span>
            </h2>
            <p className="mt-6 md:mt-0 text-white/70 leading-relaxed text-lg">
              They don&rsquo;t properly cover the complexity of the scheduling,
              operations, and maintenance behind the scenes of a crane rental
              company.
            </p>
            <p className="mt-4 text-white/80 text-lg">
              Boomline is different — built from the ground up for crane
              companies, by people who run them.
            </p>
          </div>

          <div id="product-demo" className="scroll-mt-20">
            <h3 className="mb-3 text-lg font-semibold text-white sm:text-xl">
              Explore a few of Boomline’s features
            </h3>
            <div className="-mx-5 sm:mx-0"><LiveProductShowcase /></div>
          </div>
        </div>
      </section>

      {/* FEATURES — BENTO */}
      <section id="features" className="relative border-t border-white/5 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6">
            <div>
              <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
                Everything your crane operation needs.
              </h2>
            </div>
            <div className="flex flex-col items-start md:items-end gap-3">
              <p className="text-white/55 max-w-sm text-sm md:text-right leading-relaxed">
                Use what you need today. Add or drop anything as your
                operation changes.
              </p>
              <Link
                to="/features"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-yellow)] hover:text-white transition-colors"
              >
                See all features
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </Link>
            </div>
          </div>

          <div className="platform-index border-t border-white/30">
            {features.map((f) => (
              <article key={f.title}>
                <h3 className="text-2xl sm:text-3xl font-semibold">{f.title}</h3>
                <div>
                  <p className="max-w-prose leading-relaxed text-white/70">{f.body}</p>
                  {f.link && (
                    <Link
                      to={f.link.to}
                      className="mt-2 inline-flex min-h-8 items-center text-sm font-medium text-[var(--color-yellow)] hover:text-white transition-colors"
                    >
                      Learn more about {f.link.label}
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MODULES — links to each service page */}
      <section id="modules" className="relative border-t border-white/5 py-8 sm:py-12">
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl mb-6">
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
              Crane rental software, module by module
            </h2>
            <p className="mt-4 text-white/70 leading-relaxed">
              Take a closer look at each part of Boomline.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {modules.map((m) => (
              <Link
                key={m.to}
                to={m.to}
                className="group border-t border-white/20 px-1 py-5 hover:border-white/40 transition-colors"
              >
                <h3 className="text-lg font-semibold text-white tracking-tight">
                  {m.title}:{' '}
                  <span className="text-[var(--color-yellow)] group-hover:text-white transition-colors">{m.anchor}</span>
                </h3>
                <p className="mt-2 text-sm text-white/65 leading-relaxed">{m.body}</p>
              </Link>
            ))}
          </div>
          <div className="mt-6">
            <Link to="/crane-rental-software" className="secondary-action">
              See the complete crane rental software platform
            </Link>
          </div>
        </div>
      </section>

      {/* ROLES */}
      <section id="roles" className="relative border-t border-white/5 py-8 sm:py-12">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 sm:px-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
          <div>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white">
              Role-based Access
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-white/70">
              Every person on your crew sees exactly what they need. Nothing
              more, nothing less. Permissions handled, hierarchy respected.
            </p>
          </div>
          <div className="border-t border-white/20">
            {roles.map(role => {
              const expanded = selectedRole === role.label
              const panelId = 'permissions-' + role.label.toLowerCase().replaceAll(' ', '-')
              return (
                <div key={role.label} className="border-b border-white/15">
                  <h3>
                    <button type="button" aria-expanded={expanded} aria-controls={panelId}
                      onClick={() => setSelectedRole(expanded ? null : role.label)}
                      className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 py-2 text-left text-xl font-semibold text-white hover:text-[var(--color-yellow)]">
                      {role.label}
                      <span aria-hidden="true" className={expanded ? 'text-[var(--color-yellow)]' : 'text-white/60'}>{expanded ? '−' : '+'}</span>
                    </button>
                  </h3>
                  <div id={panelId} hidden={!expanded} className="pb-5">
                    <p className="leading-relaxed text-white/75">{role.desc}</p>
                    <ul className="mt-3 border-l-2 border-[var(--color-yellow)] pl-4 text-sm leading-6 text-white">
                      {role.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}
                    </ul>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="relative border-t border-white/5 py-8 sm:py-12 overflow-hidden">
        <div className="relative max-w-3xl mx-auto px-6 sm:px-8 text-center">
          <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
            Ready to modernize your operation?
          </h2>
          <p className="mt-6 text-white/60 leading-relaxed max-w-xl mx-auto">
            Book a platform walkthrough. We&rsquo;ll show you Boomline running on a
            real crane company&rsquo;s data.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" inline rounded onClick={openDemo} className="booking-action">
                Book a demo
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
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
