import { AnimatePresence, motion, useInView } from 'framer-motion'
import { Check, FileScan, GraduationCap, Link2, Mic, Sparkles, Wrench } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// Boomline AI on the home page. Every capability here exists in the product today
// (assistant actions with a confirmation window, voice commands, owner questions,
// paper inspection sheet import, safety quiz questions, connecting your own model).
// The examples are sample data and describe outcomes, not how it is built.

type Step = { label: string; detail: string }
type Scenario = {
  key: string
  desk: string
  voice?: boolean
  ask: string
  reads: string[]
  // An action plan the person confirms, or an answer when it is a question
  plan?: Step[]
  answer?: Step[]
  doneNote?: string
}

const SCENARIOS: Scenario[] = [
  {
    key: 'dispatch',
    desk: 'Dispatch',
    voice: true,
    ask: 'Put Sam on Riverfront tomorrow as the oiler and text the crew.',
    reads: ['Tomorrow’s board', 'Sam Patel · certifications', 'Riverfront Tower · 6:00 AM'],
    plan: [
      { label: 'Assign Sam Patel', detail: 'Riverfront Tower · Oiler · Unit 250' },
      { label: 'Text 2 people', detail: 'Drew Lane, Sam Patel · 6:00 AM start' },
    ],
    doneNote: 'Riverfront is fully crewed. Drew and Sam have their start time.',
  },
  {
    key: 'shop',
    desk: 'Shop',
    voice: true,
    ask: 'Hydraulic hose leaking on Unit 160. Write it up and take it down tomorrow.',
    reads: ['Unit 160 · service history', 'Tomorrow’s board'],
    plan: [
      { label: 'Open work order', detail: 'Unit 160 · hydraulic hose leak' },
      { label: 'Mark Unit 160 down', detail: 'Tomorrow · reason: work order' },
      { label: 'Flag the board', detail: 'Bridge Deck at 8:00 AM needs another crane' },
    ],
    doneNote: 'Work order is open and the Bridge Deck job shows the gap.',
  },
  {
    key: 'office',
    desk: 'Office',
    ask: 'Bill Westside for yesterday.',
    reads: ['Westside Medical · signed field ticket', 'Customer rates'],
    plan: [
      { label: 'Draft invoice', detail: 'Westside Medical · 9.5 hrs Unit 90 + crew' },
      { label: 'Attach field ticket', detail: 'Signed 4:12 PM by the site super' },
    ],
    doneNote: 'Invoice drafted from the signed ticket, ready to review.',
  },
  {
    key: 'owner',
    desk: 'Owner',
    ask: 'What should I worry about this month?',
    reads: ['Jobs', 'Fleet & service', 'Invoices', 'Certifications'],
    answer: [
      { label: '3 cranes due for annual inspection', detail: 'Units 90, 160 and 250, all before the 30th' },
      { label: '$18,400 past 45 days', detail: 'Two Westside invoices still open' },
      { label: 'Mike Kowalski’s card expires Friday', detail: 'He is on four jobs next week' },
    ],
  },
]

const CAPABILITIES = [
  { icon: Wrench, title: 'Does the work', body: 'Dispatches crews, opens work orders, drafts quotes and invoices. Nothing changes until you confirm.' },
  { icon: Mic, title: 'Talk from the cab', body: 'Say it instead of typing it. Built for gloves, trucks and job sites.' },
  { icon: Sparkles, title: 'Ask the whole company', body: 'Questions answered from your own jobs, fleet, invoices and people, not the internet.' },
  { icon: FileScan, title: 'Paper to digital', body: 'Your paper inspection sheets become digital checklists, read by AI and checked by us.' },
  { icon: GraduationCap, title: 'Safety quizzes, written', body: 'Training questions drafted from your own safety topics, ready to review and assign.' },
  { icon: Link2, title: 'Connect your own AI', body: 'Connect your own ChatGPT, Claude or Grok to Boomline, with your approval and your permissions.' },
]

type Phase = 'typing' | 'reading' | 'plan' | 'done'

function Demo({ s, auto, onFinished }: { s: Scenario; auto: boolean; onFinished: () => void }) {
  const [typed, setTyped] = useState(0)
  const [phase, setPhase] = useState<Phase>('typing')
  const [read, setRead] = useState(0)

  // Type the request, then read the records one at a time
  useEffect(() => {
    if (phase === 'typing') {
      if (typed >= s.ask.length) {
        const t = setTimeout(() => setPhase('reading'), 350)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => setTyped((n) => n + 1), 24)
      return () => clearTimeout(t)
    }
    if (phase === 'reading') {
      if (read >= s.reads.length) {
        const t = setTimeout(() => setPhase(s.answer ? 'done' : 'plan'), 300)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => setRead((n) => n + 1), 380)
      return () => clearTimeout(t)
    }
    if (phase === 'plan' && auto) {
      const t = setTimeout(() => setPhase('done'), 2600)
      return () => clearTimeout(t)
    }
    if (phase === 'done' && auto) {
      const t = setTimeout(onFinished, 3200)
      return () => clearTimeout(t)
    }
  }, [phase, typed, read, s, auto, onFinished])

  return (
    <div className="flex h-full flex-col gap-4">
      {/* The request */}
      <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[.03] p-4">
        <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${s.voice ? 'bg-[var(--color-yellow)] text-black' : 'bg-white/10 text-white/70'}`}>
          {s.voice ? <Mic size={15} /> : <span className="text-[11px] font-bold">You</span>}
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/45">{s.voice ? 'Said from the truck' : 'Typed'} · {s.desk}</p>
          <p className="mt-1 text-[15px] font-medium leading-snug text-white sm:text-base">
            “{s.ask.slice(0, typed)}
            {phase === 'typing' && <span className="ml-px inline-block h-4 w-[2px] translate-y-0.5 animate-pulse bg-[var(--color-yellow)]" />}
            {phase !== 'typing' && '”'}
          </p>
        </div>
      </div>

      {/* What it read */}
      {phase !== 'typing' && (
        <div>
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--color-yellow)]">
            <Sparkles size={12} /> Boomline AI read your records
          </p>
          <div className="flex flex-wrap gap-1.5">
            {s.reads.slice(0, read).map((r) => (
              <motion.span
                key={r}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[.04] px-2 py-1 text-[12px] text-white/75"
              >
                <Check size={11} className="text-emerald-400" /> {r}
              </motion.span>
            ))}
          </div>
        </div>
      )}

      {/* Plan to confirm, or the answer */}
      {(phase === 'plan' || phase === 'done') && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-white/10 bg-[#141b1c]">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <span className="text-[13px] font-semibold text-white">{s.answer ? 'Here is what needs you' : phase === 'done' ? 'Done' : 'Ready to do this?'}</span>
            {!s.answer && (
              <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${phase === 'done' ? 'bg-emerald-400/15 text-emerald-300' : 'bg-[var(--color-yellow)]/15 text-[var(--color-yellow)]'}`}>
                {phase === 'done' ? 'Confirmed' : 'Needs your OK'}
              </span>
            )}
          </div>
          <ul className="divide-y divide-white/5">
            {(s.plan ?? s.answer ?? []).map((step, i) => (
              <motion.li
                key={step.label}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.12 }}
                className="flex items-start gap-3 px-4 py-3"
              >
                <span
                  className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
                    s.answer
                      ? 'border-[var(--color-yellow)]/60 text-[var(--color-yellow)]'
                      : phase === 'done'
                        ? 'border-emerald-400 bg-emerald-400 text-black'
                        : 'border-white/25 text-transparent'
                  }`}
                >
                  {s.answer ? <span className="text-[10px] font-bold">{i + 1}</span> : <Check size={12} strokeWidth={3} />}
                </span>
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-white">{step.label}</p>
                  <p className="text-[13px] text-white/55">{step.detail}</p>
                </div>
              </motion.li>
            ))}
          </ul>
          {s.plan && (
            <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3">
              <AnimatePresence mode="wait">
                {phase === 'plan' ? (
                  <motion.div key="ask" exit={{ opacity: 0 }} className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPhase('done')}
                      className="cursor-pointer rounded-lg bg-[var(--color-yellow)] px-3.5 py-1.5 text-[13px] font-semibold text-black hover:brightness-110"
                    >
                      Confirm
                    </button>
                    <span className="rounded-lg border border-white/15 px-3.5 py-1.5 text-[13px] font-semibold text-white/60">Change</span>
                  </motion.div>
                ) : (
                  <motion.p key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[13px] text-emerald-300">
                    {s.doneNote}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      )}
    </div>
  )
}

export default function AiSection({ asPage = false }: { asPage?: boolean }) {
  const Title = asPage ? 'h1' : 'h2'
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const [idx, setIdx] = useState(0)
  const [run, setRun] = useState(0) // remounts the demo on each pick
  const [userPicked, setUserPicked] = useState(false)
  const s = SCENARIOS[idx]

  const pick = (i: number) => {
    setUserPicked(true)
    setIdx(i)
    setRun((r) => r + 1)
  }

  return (
    <section id="ai" aria-labelledby="ai-title" className={`relative overflow-hidden py-16 sm:py-24 ${asPage ? 'pt-28 sm:pt-36' : 'border-t border-white/5'}`}>
      <div className="pointer-events-none absolute -right-40 top-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(255,184,0,.10),transparent)]" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14">
        <div>
          <p className="mb-5 w-fit border-l-2 border-[var(--color-yellow)] pl-3 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--color-yellow)] sm:text-xs">
            Crane software foundation · modern AI
          </p>
          <Title id="ai-title" className="font-bold uppercase leading-[0.92] tracking-[-0.02em] text-white" style={{ fontSize: 'clamp(2.4rem, 5vw, 4.5rem)' }}>
            Built for cranes.
            <span className="block text-[var(--color-yellow)]">Powered by modern AI.</span>
          </Title>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-white/70 sm:text-lg">
            Boomline is crane rental software first: dispatch, equipment, inspections, certifications and billing, built with
            the people who run crane companies. Modern AI runs on that foundation, so it knows your jobs, cranes and crews, and
            it does the work, not just the talking. It shows you the plan and waits for your OK.
          </p>

          <div role="tablist" aria-label="Examples" className="mt-8 flex flex-wrap gap-2">
            {SCENARIOS.map((sc, i) => (
              <button
                key={sc.key}
                type="button"
                role="tab"
                aria-selected={i === idx}
                onClick={() => pick(i)}
                className={`cursor-pointer rounded-full border px-4 py-1.5 text-[13px] font-semibold transition-colors ${
                  i === idx ? 'border-[var(--color-yellow)] bg-[var(--color-yellow)]/10 text-[var(--color-yellow)]' : 'border-white/15 text-white/60 hover:border-white/35 hover:text-white'
                }`}
              >
                {sc.desk}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[13px] text-white/40">Pick a desk to see it work. Sample data.</p>
        </div>

        <div ref={ref} className="relative min-h-[460px] rounded-2xl border border-white/10 bg-[#0f1516]/90 p-4 shadow-[0_30px_80px_-30px_rgba(0,0,0,.8)] sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13px] font-semibold text-white">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-[var(--color-yellow)] text-black">
                <Sparkles size={13} />
              </span>
              Boomline AI
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">Sample data</span>
          </div>
          {inView || userPicked ? (
            <Demo
              key={`${s.key}-${run}`}
              s={s}
              auto={!userPicked}
              onFinished={() => {
                setIdx((i) => (i + 1) % SCENARIOS.length)
                setRun((r) => r + 1)
              }}
            />
          ) : null}
        </div>
      </div>

      {/* What it can do */}
      <div className="relative mx-auto mt-16 max-w-6xl px-6 sm:px-8">
        <ul className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map(({ icon: Icon, title, body }) => (
            <li key={title} className="bg-[var(--color-bg)] p-6">
              <Icon size={20} className="text-[var(--color-yellow)]" aria-hidden="true" />
              <h3 className="mt-3 text-[17px] font-semibold text-white">{title}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-white/60">{body}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 lg:grid-cols-4">
          {[
            ['Works in', 'Dispatch, shop, office and field'],
            ['Works from', 'Your company’s own records'],
            ['Asks first', 'Nothing changes until you confirm'],
            ['Connect your own AI', 'ChatGPT, Claude or Grok, with your approval'],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">{k}</dt>
              <dd className="mt-1.5 text-[15px] text-white">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
