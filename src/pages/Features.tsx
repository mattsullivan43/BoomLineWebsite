import { Button, List, ListItem } from 'konsta/react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  Send,
  Lightbulb,
  Calculator,
  Activity,
  MapPin,
  FileSignature,
  Wrench,
  ClipboardList,
  Construction,
  Truck,
  Users,
  RefreshCw,
  Clock,
  CalendarOff,
  FileWarning,
  Receipt,
  DollarSign,
  TrendingUp,
  PieChart,
  BarChart3,
  AlertTriangle,
  Bell,
  Mic,
  Sparkles,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import FeatureMarquee from '../components/FeatureMarquee'
import { useDemo } from '../contexts/DemoContext'

/** Service page link, rendered as "Learn more about {label}". */
type ServiceLink = { to: string; label: string }
type Feature = { Icon: LucideIcon; title: string; body: string; link?: ServiceLink }
type Category = {

  title: string
  description: string
  link?: ServiceLink
  features: Feature[]
  layout?: 'row' | 'tile'
}

const categories: Category[] = [
  {

    title: 'Run the day, every day.',
    description:
      'The board, the calendar, the dispatch — everything you need to run the day.',
    link: { to: '/crane-dispatch-software', label: 'crane dispatch software' },
    layout: 'row',
    features: [
      {
        Icon: Briefcase,
        title: 'Jobs',
        body: 'Calendar and list views. Multi-day jobs, multi-crane jobs, job-site notes — all linked to a customer record.',
      },
      {
        Icon: Send,
        title: 'Daily Dispatch',
        body: 'One board for the whole day. See who’s available, assigned, or off — then push the dispatch to every employee and outside trucking partner at once.',
      },
      {
        Icon: Lightbulb,
        title: 'Unscheduled Jobs',
        body: 'The pipeline of work that isn’t on the calendar yet. Quote it, schedule it, lose nothing.',
      },
      {
        Icon: Calculator,
        title: 'Quotes',
        body: 'Build quotes from rate tables. Convert to jobs in one step. Send PDF to customer.',
      },
      {
        Icon: Activity,
        title: 'Customizable Dashboard for Operations',
        body: 'Customize your dashboard by selecting the features most important to you.',
      },
      {
        Icon: MapPin,
        title: 'Job-site Logistics',
        body: 'Address, contact, lift specs, access notes. Everything the operator needs before showing up.',
      },
      {
        Icon: FileSignature,
        title: 'Field Tickets',
        body: 'Live digital job tickets, first and second signatures captured, linked to the job for billing. Exportable customer copy.',
        link: { to: '/crane-field-ticket-software', label: 'crane field ticket software' },
      },
      {
        Icon: Clock,
        title: 'Timesheets',
        body: 'Weekly grid by employee. Standard time and overtime auto-calc by job. Export to PDF.',
      },
      {
        Icon: CalendarOff,
        title: 'Time Off',
        body: 'Request, approve, balance-track. Visible on the dispatch board so you don’t double-book.',
      },
      {
        Icon: FileWarning,
        title: 'Safety & Training',
        body: 'Keep employees up to date with company safety standards.',
        link: { to: '/crane-certification-tracking', label: 'crane certification tracking' },
      },
    ],
  },
  {

    title: 'Cranes that earn their keep.',
    description:
      'Track every asset. Catch problems before downtime. Stay one step ahead.',
    link: { to: '/crane-maintenance-software', label: 'crane maintenance software' },
    features: [
      {
        Icon: Wrench,
        title: 'Maintenance Command Center',
        body: 'Recurring service intervals by hours, miles, or calendar days. Whichever-comes-first logic. Overdue / Due soon / On track.',
      },
      {
        Icon: ClipboardList,
        title: 'Work Orders',
        body: 'Create field, shop, or maintenance work orders. Filtered by priority status. Ability to assign to techs or employees.',
      },
      {
        Icon: Construction,
        title: 'Cranes',
        body: 'Full asset record per machine. Hours, miles, inspections, maintenance log, work order history.',
        link: { to: '/crane-inspection-software', label: 'crane inspection software' },
      },
      {
        Icon: Truck,
        title: 'Other Assets',
        body: 'Trucks, trailers, forklifts, and more — tracked alongside cranes. Same logic, same visibility.',
      },
      {
        Icon: Users,
        title: 'Outside Trucking and Employees',
        body: 'Track third-party trucking and outside employees to stay on top of your managed jobs.',
      },
      {
        Icon: RefreshCw,
        title: 'Re-Rent Tracking',
        body: 'When you sub work out or rent machines. Cost, duration, customer billing — all reconciled.',
      },
    ],
  },
  {

    title: 'Bill faster. Get paid faster.',
    description:
      'Job data flows straight to invoices. Invoices flow straight to QuickBooks.',
    features: [
      {
        Icon: Receipt,
        title: 'Billing',
        body: 'Hourly, daily, or project-based. Standby, overtime, travel, mileage — all built in.',
      },
      {
        Icon: DollarSign,
        title: 'Invoicing',
        body: 'Generate from job data. Email to customer. Track sent / paid.',
      },
      {
        Icon: RefreshCw,
        title: 'QuickBooks Integration',
        body: 'Two-way sync. Customers, items, invoices, payments. No double-entry, ever.',
      },
      {
        Icon: TrendingUp,
        title: 'Outstanding AR',
        body: 'Past-due tracking with aging buckets. Resend in one step. See concentration by customer.',
      },
    ],
  },
  {

    title: 'Owner-grade analytics — plus an AI that listens.',
    description:
      'The numbers behind the numbers — every crane’s ROI, every customer’s weight, every risk on the horizon. And if you want, an AI you can talk to.',
    features: [
      {
        Icon: Mic,
        title: 'Voice AI',
        body: 'Talk to Boomline on phone or desktop. Update jobs, dispatch crews, or log a note out loud — the AI writes it into the right record. Turn it off if you don’t want it.',

      },
      {
        Icon: Sparkles,
        title: 'AI Business Analyst',
        body: 'Ask "which crane underperformed this quarter?" or "who’s our concentration risk?" — the AI reads your data and answers in clear, direct language.',

      },
      {
        Icon: BarChart3,
        title: 'Equipment ROI',
        body: 'Jobs-per-crane, this quarter vs last. Which machines earn their keep, which collect dust.',
      },
      {
        Icon: PieChart,
        title: 'Customer Concentration',
        body: 'Top customers by revenue and amount of jobs.',
      },
      {
        Icon: AlertTriangle,
        title: 'Maintenance Risk',
        body: 'Overdue maintenance exposure. Inspection gaps. Where downtime is about to bite.',
      },
      {
        Icon: Bell,
        title: 'Notifications',
        body: 'Inspections expiring, certs lapsing, jobs unassigned. The right alert, to the right person, at the right time.',
      },
    ],
  },
]

const ease = [0.19, 1, 0.22, 1] as const

export default function Features() {
  const { open: openDemo } = useDemo()
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden pt-28 pb-10 sm:pt-40 sm:pb-16">

        <div className="relative max-w-6xl mx-auto px-6 sm:px-8">

          <motion.h1
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05, ease }}
            className="max-w-[18ch] text-5xl sm:text-7xl md:text-8xl font-bold tracking-[-0.04em] leading-[1.05] text-white text-balance"
          >
            Everything your crane operation{' '}
            <span
              style={{ fontFamily: 'var(--font-accent)', letterSpacing: '0.005em' }}
              className="font-semibold text-[var(--color-yellow)]"
            >
              Actually Needs.
            </span>
          </motion.h1>

          <motion.p
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease }}
            className="mt-7 text-lg text-white/60 max-w-2xl leading-relaxed"
          >
            Everything from dispatch to the back office. Start small or
            run the full platform — we flip features on as you grow.
            Looking for the overview? See Boomline&rsquo;s{' '}
            <Link to="/crane-rental-software" className="text-white underline underline-offset-4 hover:text-[var(--color-yellow)]">crane rental software</Link>.
          </motion.p>

          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease }}
            className="mt-8 flex flex-wrap items-center justify-start gap-3"
          >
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
          </motion.div>
        </div>
      </section>

      <FeatureMarquee />

      {/* CATEGORIES */}
      {categories.map((cat, i) => (
        <CategorySection key={cat.title} cat={cat} index={i} />
      ))}

      {/* CTA */}
      <section className="relative border-t border-white/5 py-24 overflow-hidden">
        <div className="relative max-w-3xl mx-auto px-6 sm:px-8 text-center">
          <h2 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.05] text-white text-balance">
            Want to see it{' '}
            <span
              style={{ fontFamily: 'var(--font-accent)', letterSpacing: '0.005em' }}
              className="font-semibold text-[var(--color-yellow)]"
            >
              Running?
            </span>
          </h2>
          <p className="mt-6 text-white/60 max-w-xl mx-auto">
            Book a platform walkthrough and we&rsquo;ll walk through Boomline on
            real crane company workflows. Or start with the overview of
            Boomline&rsquo;s{' '}
            <Link to="/crane-rental-software" className="text-white underline underline-offset-4 hover:text-[var(--color-yellow)]">crane rental software</Link>.
          </p>
          <div className="mt-7 flex items-center justify-center gap-3 flex-wrap">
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

function CategorySection({ cat, index }: { cat: Category; index: number }) {

  return (
    <section
      className={[
        'relative border-t border-white/5 py-20 sm:py-24',
        index % 2 === 1 ? 'bg-[var(--color-bg-2)]/40' : '',
      ].join(' ')}
    >
      <div className="capability-section max-w-6xl mx-auto px-6 sm:px-8">
        <div className="capability-heading mb-10">
          <div className="md:col-span-5">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.03em] leading-[1.05] text-white text-balance">
              {cat.title}
            </h2>
          </div>
          <p className="mt-5 text-white/60 text-base leading-relaxed self-end">
            {cat.description}
            {cat.link && (
              <>
                {' '}
                <Link to={cat.link.to} className="font-medium text-[var(--color-yellow)] hover:text-white transition-colors">
                  Learn more about {cat.link.label}
                </Link>
              </>
            )}
          </p>
        </div>

        <List inset strong className="catalog-list">
          {cat.features.map(({ Icon, title, body, link }) => (
            <ListItem key={title}
              media={<Icon size={21} strokeWidth={1.75} className="text-[var(--color-yellow)]" />}
              innerChildren={<div className="py-2">
                <h3 className="text-xl font-semibold leading-tight">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/70">{body}</p>
                {link && (
                  <Link to={link.to} className="mt-1 inline-flex min-h-8 items-center text-sm font-medium text-[var(--color-yellow)] hover:text-white transition-colors">
                    Learn more about {link.label}
                  </Link>
                )}
              </div>}
            />
          ))}
        </List>
      </div>
    </section>
  )
}
