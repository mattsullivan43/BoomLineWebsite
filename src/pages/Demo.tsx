import { useEffect, useRef, useState } from 'react'
import { CalendarCheck, CircleCheck } from 'lucide-react'
import DemoRequestForm, { type SavedLead } from '../components/DemoRequestForm'

// Set VITE_CALENDLY_URL (e.g. https://calendly.com/boomline/demo) in the
// deploy workflow's variables. Without it the page still saves the lead and
// says we will call to schedule, as the old pop-up did.
const CALENDLY_URL = import.meta.env.VITE_CALENDLY_URL as string | undefined

const STEPS = [
  {
    title: 'Your day, today',
    body: 'Walk us through how tomorrow gets scheduled now: the calls, the texts, the whiteboard, who goes where with which crane, and where it falls apart.',
  },
  {
    title: 'The same day in Boomline',
    body: 'We run that day on the board: crews and cranes on jobs, the dispatch on the operator’s phone, then the inspection, ticket and invoice that follow the job.',
  },
  {
    title: 'What to turn on first',
    body: 'Pick what matters most to your operation today. Add the rest as you grow. If it is not a fit, we will tell you.',
  },
]

function calendlySrc(lead: SavedLead) {
  const url = new URL(CALENDLY_URL!)
  url.searchParams.set('embed_type', 'Inline')
  url.searchParams.set('embed_domain', window.location.host)
  url.searchParams.set('hide_gdpr_banner', '1')
  url.searchParams.set('background_color', '182021')
  url.searchParams.set('text_color', 'ffffff')
  url.searchParams.set('primary_color', 'ffb800')
  // Calendly's documented prefill, so the visitor does not type it twice.
  if (lead.name) url.searchParams.set('name', lead.name)
  if (lead.email) url.searchParams.set('email', lead.email)
  return url.toString()
}

function Scheduler({ lead }: { lead: SavedLead }) {
  const [booked, setBooked] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => heading.current?.focus(), [booked])
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== 'https://calendly.com') return
      const data = e.data as { event?: string } | null
      if (data?.event === 'calendly.event_scheduled') setBooked(true)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  if (booked || !CALENDLY_URL)
    return (
      <div className="py-10 text-center">
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full border border-emerald-400/30 bg-emerald-400/15 text-emerald-400">
          {booked ? <CalendarCheck size={26} /> : <CircleCheck size={26} />}
        </span>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold text-white outline-none">
          {booked ? 'You’re booked.' : 'Request received.'}
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-white/60">
          {booked
            ? 'The calendar invite is on its way to your email. Bring one real day of jobs and we will run it together.'
            : 'Thanks. We will call within one business day to set a time.'}
        </p>
      </div>
    )
  return (
    <div>
      <h2 ref={heading} tabIndex={-1} className="mb-1 text-2xl font-bold text-white outline-none">Pick a time.</h2>
      <p className="mb-4 text-sm text-white/55">The calendar sends the confirmation and the invite.</p>
      <iframe
        title="Pick a time for your Boomline demo"
        src={calendlySrc(lead)}
        className="h-[680px] w-full rounded-xl border border-white/10 bg-[var(--color-bg-2)]"
      />
    </div>
  )
}

export default function Demo() {
  const [lead, setLead] = useState<SavedLead | null>(null)
  const step = lead ? 2 : 1
  return (
    <section className="relative pb-16 pt-28 sm:pt-32">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
        {/* What the call is */}
        <div className="lg:pt-4">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-yellow)]">Book a demo</p>
          <h1 className="text-balance text-5xl font-bold leading-[0.98] tracking-[-0.03em] text-white sm:text-6xl">
            Bring tomorrow&rsquo;s jobs.{' '}
            <span className="text-[var(--color-yellow)]">We&rsquo;ll put them on one board.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/65">
            A call for crane companies with people who build Boomline alongside crane operators. You show us how a day runs now. We show you the same
            day in Boomline, and you decide what to fix first.
          </p>

          <h2 className="mt-12 text-2xl font-bold tracking-tight text-white">What happens on the call</h2>
          <ol className="mt-4 border-t border-white/15">
            {STEPS.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-x-2 border-b border-white/15 py-6">
                <span className="pt-1 font-mono text-xs text-[var(--color-yellow)]">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="text-xl font-semibold text-white">{s.title}</h3>
                  <p className="mt-1.5 leading-relaxed text-white/65">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* The funnel: details, then a time */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-white/10 bg-[var(--color-bg-2)] p-5 sm:p-7">
            <ol className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em]" aria-label="Progress">
              {['Your details', 'Pick a time'].map((label, i) => (
                <li key={label} className="flex items-center gap-2" aria-current={step === i + 1 ? 'step' : undefined}>
                  <span className={`grid h-6 w-6 place-items-center rounded-full text-[11px] ${step > i + 1 ? 'bg-emerald-400/20 text-emerald-300' : step === i + 1 ? 'bg-[var(--color-yellow)] text-[#161819]' : 'bg-white/10 text-white/50'}`}>
                    {step > i + 1 ? '✓' : i + 1}
                  </span>
                  <span className={step === i + 1 ? 'text-white' : 'text-white/45'}>{label}</span>
                  {i === 0 && <span className="ml-1 h-px w-8 bg-white/20" aria-hidden="true" />}
                </li>
              ))}
            </ol>
            {lead ? (
              <Scheduler lead={lead} />
            ) : (
              <>
                <h2 className="mb-1 text-2xl font-bold text-white">Tell us about your operation.</h2>
                <p className="mb-5 text-sm text-white/55">Two minutes. Then you pick a time that works.</p>
                <DemoRequestForm onSaved={setLead} />
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
