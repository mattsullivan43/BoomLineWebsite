import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Breadcrumbs } from '../components/BlogParts'
import DemoButton from '../components/DemoButton'
import { useDemo } from '../contexts/DemoContext'

// /demo: a real URL for "Book a demo" (crawlers, no-JS visitors, links from
// blog posts). Booking itself is the same DemoModal the rest of the site
// opens; this page opens it on load and keeps a button to reopen it.
export default function Demo() {
  const { open: openDemo } = useDemo()

  useEffect(() => {
    openDemo()
    // Once, on arrival. openDemo is a new function on every render, so listing
    // it would reopen the modal each time the visitor closes it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <section className="relative pt-36 sm:pt-44 pb-24 sm:pb-32">
      <div className="max-w-3xl mx-auto px-6 sm:px-8">
        <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: 'Book a demo' }]} />
        <h1 className="text-5xl sm:text-6xl font-bold tracking-[-0.04em] leading-[1.05] text-white text-balance">
          Book a Boomline demo
        </h1>
        <p className="mt-6 text-lg text-white/70 leading-relaxed">
          A demo is a platform walkthrough of Boomline, crane rental software for dispatch, field tickets,
          inspections, maintenance, certifications and billing. No commitment.
        </p>
        <p className="mt-4 text-white/60 leading-relaxed">
          Send your contact details and a few facts about your operation: your role, your state or region, how
          many cranes and employees you have, and what you use today. Our team will respond within one business
          day to learn about your workflow and schedule your demo.
        </p>
        <div className="mt-9">
          <DemoButton />
        </div>
        <p className="mt-10 text-white/60 leading-relaxed">
          Want a look first?{' '}
          <Link to="/features" className="text-white/75 underline underline-offset-4 hover:text-[var(--color-yellow)]">
            See the features
          </Link>
        </p>
      </div>
    </section>
  )
}
