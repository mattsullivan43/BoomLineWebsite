import { Button } from 'konsta/react'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import LiveProductShowcase from '../../components/LiveProductShowcase'
import { useDemo } from '../../contexts/DemoContext'
import { craneRentalFaqs } from './craneRentalFaqs'

// Targets "crane rental software" (+ crane rental management software). The
// overview page the service pages, footer and homepage link to.
//
// Copy rules for this page: the site shows no prices, only "book a demo for a
// quote", so do not add numbers. No other products are named or compared.
// GPS tracking is still being built, so it is not mentioned. Job costing is
// not a listed feature; the reports are Equipment ROI, Customer Concentration
// and Maintenance Risk. Do not add claims the rest of the site does not make.
// Title, meta and JSON-LD live in src/seo.ts.

const accentStyle = { fontFamily: 'var(--font-accent)', letterSpacing: '0.005em' }
const accentClass = 'font-semibold text-[var(--color-yellow)]'
const h2Class = 'text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance'
const sectionClass = 'relative border-t border-white/5 py-16 sm:py-24'
const textLink = 'text-white underline underline-offset-4 hover:text-[var(--color-yellow)]'
const moreLink =
  'mt-4 inline-flex min-h-8 items-center gap-1.5 text-sm font-medium text-[var(--color-yellow)] hover:text-white transition-colors'

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
  )
}

const modules: { title: string; body: string; id?: string; link?: { to: string; label: string } }[] = [
  {
    title: 'Crane dispatch and scheduling',
    body: 'One board for the day. See crews, cranes and job sites at a glance, and see who is available, assigned or off. Push the dispatch to every employee and outside trucking partner at once, with no phone tree and no group texts. Multi-day and multi-crane jobs, job-site notes, and an Unscheduled Jobs pipeline are built in, and approved time off shows on the board so you don’t double-book an operator who is out.',
    link: { to: '/crane-dispatch-software', label: 'Explore crane dispatch software' },
  },
  {
    title: 'Quotes and job-site logistics',
    body: 'Build quotes from rate tables, send the PDF to the customer, and convert the quote to a job in one step when it’s won. Each job carries the address, contact, lift specs and access notes the operator needs before showing up.',
  },
  {
    title: 'Field tickets and timesheets',
    body: 'Live digital job tickets capture first and second signatures and link to the job for billing, with an exportable customer copy. Timesheets run on a weekly grid by employee, with standard time and overtime calculated by job and exportable to PDF.',
    link: { to: '/crane-field-ticket-software', label: 'Explore crane field ticket software' },
  },
  {
    title: 'Equipment, maintenance and work orders',
    body: 'Every crane has a full asset record: hours, miles, inspections, maintenance log and work order history. Set recurring service intervals by hours, miles or calendar days, with whichever-comes-first logic, and see what is overdue, due soon or on track. Trucks, trailers and forklifts are tracked alongside the cranes, and re-rent tracking covers the machines you sub out or rent in.',
    link: { to: '/crane-maintenance-software', label: 'Explore crane maintenance software' },
  },
  {
    title: 'Daily and monthly crane inspections',
    body: 'Operators file daily and monthly inspections from their device. Each one is tracked in the field and converted to a PDF document, so the record lives on the crane instead of in a binder in the truck.',
    link: { to: '/crane-inspection-software', label: 'Explore crane inspection software' },
  },
  {
    title: 'Operator certifications and safety training',
    body: 'Keep medical cards, training records and certifications in one place, with alerts before anything expires, plus safety and training records to keep employees current with company safety standards.',
    link: { to: '/crane-certification-tracking', label: 'Explore crane certification tracking' },
  },
  {
    id: 'billing',
    title: 'Invoicing, billing and QuickBooks sync',
    body: 'Job data flows straight to invoices. Bill hourly, daily or by the project, with standby, overtime, travel and mileage built in. Email invoices to customers, track what’s sent and paid, and watch past-due balances in aging buckets. A two-way QuickBooks sync covers customers, items, invoices and payments, so nothing is entered twice.',
  },
  {
    title: 'Reports, analytics and Voice AI',
    body: 'See equipment ROI by crane, customer concentration, and maintenance risk, including overdue maintenance and inspection gaps. Ask the AI Business Analyst a question like which crane underperformed this quarter, or use Voice AI to update jobs, dispatch crews or log a note out loud. Both can be turned off if you don’t want them.',
  },
]

const audiences = [
  { who: 'Owners and admins', what: 'get equipment, financials, user management, reports and analytics across every location.' },
  { who: 'Dispatchers and foremen', what: 'run the day: job dispatch, crew assignments and oversight of maintenance.' },
  { who: 'Operators and employees', what: 'see their jobs, file pre-op checklists and inspections, and clock in from any device.' },
  { who: 'Sales teams', what: 'work from the first inquiry through the quote.' },
  { who: 'Mechanics', what: 'see assigned work orders, equipment downtime and service records.' },
]

export default function CraneRentalSoftware() {
  const { open: openDemo } = useDemo()
  const { hash } = useLocation()

  // Links such as /crane-rental-software#billing arrive by client-side
  // navigation, where the browser does not scroll to the anchor itself.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <>
      {/* HERO */}
      <section className="relative pt-36 sm:pt-44 pb-16 sm:pb-20 overflow-hidden">
        <div className="relative max-w-6xl mx-auto px-6 sm:px-8 lg:grid lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-x-12">
          <h1 className="max-w-[18ch] text-5xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.04em] leading-[1.05] text-white text-balance">
            Crane rental software built by people who{' '}
            <span style={accentStyle} className={accentClass}>
              run cranes
            </span>
          </h1>
          <div className="lg:border-l lg:border-white/15 lg:pl-9">
            <p className="mt-7 lg:mt-0 text-lg text-white/70 max-w-2xl leading-relaxed">
              Boomline is crane rental software for the whole operation: dispatch and scheduling,
              quotes, field tickets, equipment maintenance, daily inspections, operator
              certifications, and invoicing that syncs to QuickBooks. It was built with trusted
              field experts, for crane companies, not adapted from generic field-service tools.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-start gap-3">
              <Button type="button" inline rounded onClick={openDemo} className="booking-action">
                Book a demo
                <Arrow />
              </Button>
              <Link to="/features" className="secondary-action">
                See all features
              </Link>
            </div>
          </div>
        </div>
        <div className="relative max-w-6xl mx-auto px-6 sm:px-8 mt-12 sm:mt-16">
          <figure
            role="group"
            aria-label="Interactive demo of the Boomline crane dispatch board, showing crews, cranes and job sites for the day"
          >
            <LiveProductShowcase />
            <figcaption className="mt-3 text-sm text-white/50">
              Interactive demo of the Boomline daily dispatch board: crews, cranes and job sites
              for the day. Use the tabs to see the jobs calendar, sales, work orders and more.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* DEFINITION */}
      <section className={sectionClass}>
        <div className="max-w-3xl mx-auto px-6 sm:px-8">
          <h2 className={h2Class}>What is crane rental software?</h2>
          <p className="mt-6 text-white/70 leading-relaxed text-lg">
            Crane rental software is the system a crane company uses to run its daily work: quoting
            jobs, scheduling cranes and operators, dispatching crews, capturing signed field
            tickets, keeping cranes maintained and inspected, tracking operator certifications, and
            billing the customer. The best crane rental software connects those steps, so a job
            quoted on Monday is on the dispatch board on Tuesday and on an invoice by the end of
            the week, without anyone retyping it.
          </p>
        </div>
      </section>

      {/* PROBLEM */}
      <section className={sectionClass}>
        <div className="max-w-3xl mx-auto px-6 sm:px-8">
          <h2 className={h2Class}>Why generic software doesn’t fit a crane rental company</h2>
          <div className="mt-6 space-y-5 text-white/70 leading-relaxed text-lg">
            <p>
              Most crane companies run on a whiteboard, a spreadsheet and a lot of phone calls, or
              on field-service software designed for plumbers and HVAC crews. Neither properly
              covers the complexity behind a crane rental company: multi-crane jobs, lift specs,
              outside trucking, operator time off, and equipment that has to be ready before it
              rolls. That is the gap Boomline’s{' '}
              <Link to="/crane-dispatch-software" className={textLink}>
                crane dispatch software
              </Link>{' '}
              and the rest of the platform were built to close.
            </p>
            <p>
              Boomline was built around those problems. It is made by people who work with crane
              companies every day, and every feature is informed by real crane operations, not
              theory.
            </p>
            <p>
              Built with trusted field experts, for crane companies. A platform built around how a
              crane company actually runs, not bolted onto generic field-service tools that were
              never made for the industry.
            </p>
          </div>
        </div>
      </section>

      {/* MODULES */}
      <section className={sectionClass}>
        <div className="max-w-6xl mx-auto px-6 sm:px-8">
          <div className="max-w-3xl mb-10 sm:mb-12">
            <h2 className={h2Class}>What Boomline covers</h2>
            <p className="mt-6 text-white/60 leading-relaxed text-lg">
              Use what you need today. Add or drop anything as your operation changes.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-x-10">
            {modules.map((m) => (
              <article key={m.title} id={m.id} className="scroll-mt-24 border-t border-white/20 py-6">
                <h3 className="text-xl font-semibold text-white tracking-tight">{m.title}</h3>
                <p className="mt-2 text-white/60 leading-relaxed">{m.body}</p>
                {m.link && (
                  <Link to={m.link.to} className={moreLink}>
                    {m.link.label} <Arrow />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* AUDIENCE */}
      <section className={sectionClass}>
        <div className="max-w-3xl mx-auto px-6 sm:px-8">
          <h2 className={h2Class}>Who Boomline is for</h2>
          <p className="mt-6 text-white/70 leading-relaxed text-lg">
            Boomline is for crane rental companies and crane companies that want one system instead
            of a whiteboard, a spreadsheet and a stack of paper. Every person sees what they need
            and nothing more, with role-based access for company admins, location admins, foremen,
            employees, sales, sales managers and mechanics.
          </p>
          <ul className="mt-6 space-y-3 border-l-2 border-[var(--color-yellow)] pl-5 text-white/70 leading-relaxed">
            {audiences.map((a) => (
              <li key={a.who}>
                <strong className="font-semibold text-white">{a.who}</strong> {a.what}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-white/70 leading-relaxed text-lg">
            Start small with what you need today, or run the full platform from day one.
          </p>
        </div>
      </section>

      {/* START SMALL */}
      <section className={sectionClass}>
        <div className="max-w-3xl mx-auto px-6 sm:px-8">
          <h2 className={h2Class}>Start small, add more as you grow</h2>
          <p className="mt-6 text-white/70 leading-relaxed text-lg">
            You don’t have to switch everything on day one. Start with dispatch, or with inspections
            and certifications, or run the full platform from the start. Features are flipped on as
            you’re ready, and you can add or drop them as your operation changes. Boomline runs on
            iOS and the web, with Android in beta.
          </p>
          <h3 className="mt-10 text-xl font-semibold text-white tracking-tight">
            Fast onboarding, minimal learning curve
          </h3>
          <p className="mt-3 text-white/70 leading-relaxed text-lg">
            Boomline is far more modern than legacy crane software, so onboarding is fast and the
            learning curve is minimal. The interface is intuitive, and crews pick it up quickly.
          </p>
        </div>
      </section>

      {/* PRICING */}
      <section className={sectionClass}>
        <div className="max-w-3xl mx-auto px-6 sm:px-8">
          <h2 className={h2Class}>How Boomline pricing works</h2>
          <p className="mt-6 text-white/70 leading-relaxed text-lg">
            Pricing depends on your fleet size and the modules you use. Book a demo for a quote.
          </p>
          <div className="mt-8">
            <Button type="button" inline rounded onClick={openDemo} className="booking-action">
              Book a demo
              <Arrow />
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ — the same list feeds the FAQPage JSON-LD in src/seo.ts */}
      <section className={sectionClass}>
        <div className="max-w-3xl mx-auto px-6 sm:px-8">
          <h2 className={`${h2Class} mb-10`}>Crane rental software FAQ</h2>
          <div className="divide-y divide-white/10 rounded-3xl bg-[var(--color-bg-2)] px-6">
            {craneRentalFaqs.map((f) => (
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
      </section>

      {/* CTA */}
      <section className={`${sectionClass} overflow-hidden`}>
        <div className="relative max-w-3xl mx-auto px-6 sm:px-8 text-center">
          <h2 className="text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.02] text-white text-balance">
            See Boomline running on a real crane company’s data
          </h2>
          <p className="mt-6 text-white/60 leading-relaxed max-w-xl mx-auto">
            Book a platform walkthrough. We’ll show you dispatch, field tickets, inspections,
            maintenance and billing running together on a real crane company’s data, and map it to
            how your operation works. Onboarding is fast, and crews pick it up quickly.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" inline rounded onClick={openDemo} className="booking-action">
              Book a demo
              <Arrow />
            </Button>
            <Link to="/crane-dispatch-software" className="secondary-action">
              Explore dispatch
            </Link>
            <Link to="/features" className={textLink}>
              See all features
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
