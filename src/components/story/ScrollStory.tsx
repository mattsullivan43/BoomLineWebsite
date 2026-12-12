import { Button } from 'konsta/react'
import {
  AnimatePresence,
  interpolate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { ArrowDown, MessageSquare, PhoneMissed, Pointer, Voicemail } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { AT, BEATS, CREW, DECOR, JOBS, TALL, TRAY, WIDE, type Job, type Rect, type StoryLayout } from './storyData'
import { CrewPanel, DecorFace, DispatchHeader, DispatchSummary, JobRow, Phone, ScrapFace, TypedCaption, type RowSlot, type RowState } from './parts'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
// Scroll-linked values are computed in JS on purpose. Framer can hand plain
// useTransform(scrollYProgress, ...) to the browser's ScrollTimeline, which
// mapped opacity differently from the transforms and left the hook half-visible.
function useRange<T extends number | string>(p: MotionValue<number>, input: number[], output: T[]): MotionValue<T> {
  const key = JSON.stringify([input, output])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const f = useMemo(() => interpolate(input, output, { clamp: true }) as (v: number) => T, [key])
  return useTransform(p, (v) => f(v))
}

const WORDS = ['texts.', 'whiteboards.', 'missed calls.', 'sticky notes.', 'spreadsheets.']

/* ------------------------------------------------------------------ */
/* One job: a scrap of paper that flies into its slot on the board     */
/* ------------------------------------------------------------------ */

function FlyingCard({
  job,
  i,
  layout,
  p,
  state,
  interactive,
  intro,
  onActivate,
}: {
  job: Job
  i: number
  layout: StoryLayout
  p: MotionValue<number>
  state: RowState
  interactive: boolean
  intro: boolean
  onActivate: (id: string) => void
}) {
  const from = layout.scraps[i]
  const to = layout.slots[i]
  const d = layout.drift[i]
  const t0 = 0.2 + i * 0.03
  const t1 = t0 + 0.11 // the last card lands at 0.40 (AT.formed)
  const input = [0, 0.18, t0, t1]
  const x = useRange(p, input, [from.x, from.x + d.x, from.x + d.x, to.x])
  const y = useRange(p, input, [from.y, from.y + d.y, from.y + d.y, to.y])
  const width = useRange(p, [t0, t1], [from.w, to.w])
  const height = useRange(p, [t0, t1], [from.h, to.h])
  const rotate = useRange(p, [t0, t1], [from.r ?? 0, 0])
  const scrapOpacity = useRange(p, [t0 + 0.05, t0 + 0.09], [1, 0])
  const cardOpacity = useRange(p, [t0 + 0.05, t0 + 0.1], [0, 1])
  return (
    <motion.div style={{ x, y, width, height, rotate, position: 'absolute', left: 0, top: 0 }} data-job={job.id}>
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ opacity: scrapOpacity }}
        initial={intro ? { scale: 0.4, opacity: 0, rotate: (from.r ?? 0) * 3 } : false}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.35 + i * 0.22 }}
      >
        <ScrapFace job={job} />
      </motion.div>
      <motion.div
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : -1}
        aria-label={interactive ? `${job.title}, ${job.time}` : undefined}
        aria-pressed={interactive ? state.selected : undefined}
        onClick={interactive ? () => onActivate(job.id) : undefined}
        onKeyDown={
          interactive
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onActivate(job.id)
                }
              }
            : undefined
        }
        whileHover={interactive ? { y: -4 } : undefined}
        className={interactive ? 'group absolute inset-0 cursor-pointer rounded-2xl' : 'pointer-events-none absolute inset-0'}
        style={{ opacity: cardOpacity }}
      >
        <JobRow job={job} compact={layout.kind === 'tall'} s={state} />
      </motion.div>
    </motion.div>
  )
}

function Decor({ d, rect, p }: { d: (typeof DECOR)[number]; rect: Rect; p: MotionValue<number> }) {
  const opacity = useRange(p, [0.14, 0.24], [1, 0])
  const y = useRange(p, [0, 0.24], [rect.y, rect.y + 70])
  const rotate = useRange(p, [0, 0.24], [rect.r ?? 0, (rect.r ?? 0) * 2.5])
  return (
    <motion.div style={{ position: 'absolute', left: 0, top: 0, x: rect.x, y, rotate, opacity, width: rect.w, height: rect.h }} aria-hidden="true">
      <DecorFace {...d} />
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Notifications that keep arriving while the visitor reads the hook   */
/* ------------------------------------------------------------------ */

const PINGS = [
  { icon: PhoneMissed, tone: 'text-[#ff6b6b] bg-[#ff4d4f]/15', title: 'Missed call', body: 'Site super · Bridge job' },
  { icon: MessageSquare, tone: 'text-sky-300 bg-sky-400/15', title: 'Dave · Westside GC', body: 'still good for 6:30??' },
  { icon: Voicemail, tone: 'text-violet-300 bg-violet-400/15', title: 'Voicemail (2)', body: 'Riverfront PM' },
  { icon: MessageSquare, tone: 'text-sky-300 bg-sky-400/15', title: 'Mike K.', body: 'who has the 90 tmrw' },
  { icon: PhoneMissed, tone: 'text-[#ff6b6b] bg-[#ff4d4f]/15', title: 'Missed call (4)', body: 'Unknown number' },
  { icon: MessageSquare, tone: 'text-sky-300 bg-sky-400/15', title: 'Yard', body: 'boom truck back yet?' },
]

function PingRain({ on }: { on: boolean }) {
  const [items, setItems] = useState<{ id: number; k: number; side: number; top: number }[]>([])
  useEffect(() => {
    if (!on) return
    let n = 0
    const tick = () => {
      n += 1
      const id = n
      setItems((xs) => [...xs.slice(-4), { id, k: n % PINGS.length, side: n % 2, top: 18 + ((n * 37) % 58) }])
    }
    const first = window.setTimeout(tick, 900)
    const iv = window.setInterval(tick, 1300)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(iv)
    }
  }, [on])
  return (
    <div className="pointer-events-none absolute inset-0 z-10 hidden overflow-hidden md:block" aria-hidden="true">
      <AnimatePresence>
        {(on ? items : []).map((it) => {
          const ping = PINGS[it.k]
          return (
            <motion.div
              key={it.id}
              initial={{ opacity: 0, y: 30, scale: 0.9, x: it.side ? 40 : -40 }}
              animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
              exit={{ opacity: 0, y: -40, transition: { duration: 0.5 } }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="absolute flex w-60 items-center gap-2.5 rounded-2xl bg-[#232b2c]/90 p-2.5 shadow-[0_20px_40px_-15px_rgba(0,0,0,.8)] ring-1 ring-white/10 backdrop-blur"
              style={{ top: `${it.top}%`, [it.side ? 'right' : 'left']: '3%' }}
            >
              <motion.span
                animate={{ rotate: [0, -12, 12, -8, 8, 0] }}
                transition={{ duration: 0.5, delay: 0.15 }}
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${ping.tone}`}
              >
                <ping.icon size={17} />
              </motion.span>
              <span className="min-w-0 text-[12px] leading-tight">
                <span className="block font-semibold text-white">{ping.title}</span>
                <span className="block truncate text-white/55">{ping.body}</span>
              </span>
              <span className="ml-auto self-start text-[10px] text-white/35">now</span>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

function RotatingWord({ still }: { still: boolean }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (still) return
    const iv = window.setInterval(() => setI((v) => (v + 1) % WORDS.length), 1700)
    return () => window.clearInterval(iv)
  }, [still])
  return (
    <span className="relative inline-grid justify-items-center overflow-hidden align-bottom">
      {/* Widest word reserves the space so the line never jumps. */}
      <span className="invisible col-start-1 row-start-1">missed calls.</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={WORDS[i]}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
          className="col-start-1 row-start-1 text-[var(--color-yellow)]"
        >
          {WORDS[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Telling the visitor what to do                                      */
/* ------------------------------------------------------------------ */

// Styled like the product's outlined buttons (e.g. "Copy from previous day").
function ScrollPrompt({ text, onClick, big }: { text: string; onClick: () => void; big?: boolean }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.3 }}
      className={
        big
          ? 'inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--color-yellow)]/70 bg-[#182021] px-5 text-[15px] font-semibold text-white shadow-[0_0_40px_-12px_rgba(255,184,0,.5)] hover:border-[var(--color-yellow)]'
          : 'inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-[#182021] px-4 text-[13px] font-semibold text-white hover:border-white/40'
      }
    >
      <motion.span animate={{ y: [0, 3, 0] }} transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }} className="text-[var(--color-yellow)]" aria-hidden="true">
        <ArrowDown size={big ? 18 : 15} />
      </motion.span>
      {text}
    </motion.button>
  )
}

/** A hand that shows how to drag a person onto a job, until the visitor tries. */
function Coach({ from, to, label }: { from: { x: number; y: number }; to: { x: number; y: number }; label: string }) {
  return (
    <motion.div
      className="pointer-events-none absolute left-0 top-0 z-30"
      initial={{ x: from.x, y: from.y, opacity: 0 }}
      animate={{ x: [from.x, from.x, to.x, to.x, to.x], y: [from.y, from.y, to.y, to.y, to.y], opacity: [0, 1, 1, 1, 0] }}
      transition={{ duration: 2.6, times: [0, 0.15, 0.6, 0.85, 1], repeat: Infinity, repeatDelay: 0.6, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      <span className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[var(--color-yellow)] bg-[#202829]/95 px-3 py-1 text-[12px] font-medium text-white shadow-2xl">
        {label}
      </span>
      <Pointer size={30} className="absolute left-2 top-1 fill-white text-[#161819] drop-shadow-[0_4px_8px_rgba(0,0,0,.6)]" />
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* The story                                                           */
/* ------------------------------------------------------------------ */

export default function ScrollStory({ onDemo }: { onDemo: () => void }) {
  const sectionRef = useRef<HTMLElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() ?? false
  const [short, setShort] = useState(false)
  const [mounted, setMounted] = useState(false)
  const isStatic = reduced || short

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const staticP = useMotionValue(0.9)
  const p = isStatic ? staticP : scrollYProgress

  // Coarse progress for React state; the motion values drive the smooth parts.
  const [scrollProg, setScrollProg] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setScrollProg(Math.round(v * 200) / 200))
  const prog = isStatic ? staticP.get() : scrollProg

  // Size: pick a layout for the space the stage gives the board, then scale it to fit.
  const [box, setBox] = useState<{ w: number; h: number } | null>(null)
  useIsoLayoutEffect(() => {
    setMounted(true)
    const el = areaRef.current
    if (!el) return
    const measure = () => {
      setBox({ w: el.clientWidth, h: el.clientHeight })
      setShort(window.innerHeight < 540)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])
  const layout = box && box.w < 760 ? TALL : WIDE
  const scale = box ? Math.min(box.w / layout.W, box.h / layout.H, 1.15) : 0.8

  // Visitor state.
  // Visitor placements in order: [crew, job]. Unsent ones wait for the Send button.
  const [placements, setPlacements] = useState<[string, string][]>([])
  const [pendingIds, setPendingIds] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [userSent, setUserSent] = useState(false)
  const [armed, setArmed] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [closedAuto, setClosedAuto] = useState(false)
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; ox: number; oy: number; moved: boolean; over: string | null } | null>(null)
  const justDragged = useRef(false)
  const [interacted, setInteracted] = useState(false)

  // "Keep scrolling" shows when the visitor stops partway through.
  const [idle, setIdle] = useState(true)
  const idleTimer = useRef<number | undefined>(undefined)
  useMotionValueEvent(scrollYProgress, 'change', () => {
    setIdle(false)
    window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => setIdle(true), 1400)
  })
  useEffect(() => () => window.clearTimeout(idleTimer.current), [])

  const intro = prog < 0.08
  const formed = prog >= AT.formed
  const crewShown = prog >= AT.crew
  const sent = prog >= AT.sent || userSent
  const field = prog >= AT.field
  const beatIdx = BEATS.reduce((acc, b, i) => (prog >= b.start ? i : acc), 0)

  const placed = useMemo(() => new Set(placements.map(([c]) => c)), [placements])
  const trayIds = TRAY.filter((id) => !placed.has(id))
  // A placed person takes the job's open slot for their role, else any open slot, else a new one.
  const rowSlots = useCallback((job: Job): RowSlot[] => {
    const out: RowSlot[] = job.slots.map((x) => ({ role: x.role, crew: crewShown ? x.crew : null, fresh: false }))
    for (const [c, j] of placements) {
      if (j !== job.id) continue
      let i = out.findIndex((x) => !x.crew && x.role === CREW[c].role)
      if (i < 0) i = out.findIndex((x) => !x.crew)
      if (i < 0) out.push({ role: CREW[c].role, crew: c, fresh: true })
      else out[i] = { ...out[i], crew: c, fresh: true }
    }
    return out
  }, [crewShown, placements])
  const crewFor = useCallback((job: Job) => rowSlots(job).flatMap((x) => (x.crew ? [x.crew] : [])), [rowSlots])
  const rows = JOBS.map(rowSlots)
  const openSlots = rows.reduce((n, r) => n + r.filter((x) => !x.crew).length, 0)
  const doneJobs = rows.filter((r) => r.every((x) => x.crew)).length
  const filled = rows.reduce((n, r) => n + r.filter((x) => x.crew).length, 0)
  const toSend = sent ? pendingIds.length : filled

  // Notices on the phone fade on their own.
  useEffect(() => {
    if (!notice) return
    const t = window.setTimeout(() => setNotice(null), 2600)
    return () => window.clearTimeout(t)
  }, [notice])
  const wasSent = useRef(false)
  useEffect(() => {
    if (sent && !wasSent.current) setNotice('New job from dispatch')
    wasSent.current = sent
  }, [sent])

  // Wide: the board sits centered until the phone comes in beside it.
  // The phone covers the crew panel (wide) or the board (tall), so it shows for the
  // dispatch and field scenes, or while the visitor has a job open.
  const phoneOpen = selected !== null || (prog >= AT.sent && prog < (layout.kind === 'wide' ? AT.yours : AT.field) && !closedAuto)
  const boardX = useMotionValue(0)

  const assign = useCallback((crewId: string, jobId: string) => {
    setPlacements((cur) => [...cur.filter(([c]) => c !== crewId), [crewId, jobId]])
    if (sent) setPendingIds((cur) => (cur.includes(crewId) ? cur : [...cur, crewId]))
    setArmed(null)
    setInteracted(true)

  }, [sent])

  const activate = useCallback((jobId: string) => {
    if (armed) return assign(armed, jobId)
    setInteracted(true)
    setSelected((cur) => (cur === jobId ? null : jobId))
  }, [armed, assign])

  const send = () => {
    setInteracted(true)
    if (!sent) {
      setUserSent(true)
      if (!selected) setSelected(JOBS[0].id)
      return
    }
    const last = placements.find(([c]) => c === pendingIds[pendingIds.length - 1])
    setPendingIds([])
    if (last) {
      setSelected(last[1])
      setNotice(`${CREW[last[0]].name.split(' ')[0]} added to your crew`)
    }
  }

  // Drag crew from the tray onto a card, in board coordinates.
  const toBoard = useCallback((clientX: number, clientY: number) => {
    const r = canvasRef.current?.getBoundingClientRect()
    if (!r) return { x: 0, y: 0 }
    return { x: (clientX - r.left) / scale - boardX.get(), y: (clientY - r.top) / scale }
  }, [scale, boardX])
  const hit = useCallback((x: number, y: number) => {
    const i = layout.slots.findIndex((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h)
    return i < 0 ? null : JOBS[i].id
  }, [layout])

  const onChipPointerDown = (id: string, e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!formed || e.button !== 0) return
    setInteracted(true)
    const pt = toBoard(e.clientX, e.clientY)
    setDrag({ id, x: pt.x, y: pt.y, ox: e.clientX, oy: e.clientY, moved: false, over: null })
  }
  useEffect(() => {
    if (!drag) return
    const move = (e: PointerEvent) => {
      const pt = toBoard(e.clientX, e.clientY)
      setDrag((d) => d && {
        ...d,
        x: pt.x,
        y: pt.y,
        moved: d.moved || Math.hypot(e.clientX - d.ox, e.clientY - d.oy) > 6,
        over: hit(pt.x, pt.y),
      })
    }
    const up = () => {
      setDrag((d) => {
        if (d?.moved) {
          justDragged.current = true
          window.setTimeout(() => (justDragged.current = false), 0)
          if (d.over) assign(d.id, d.over)
        }
        return null
      })
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [drag, toBoard, hit, assign])

  const lastBeat = beatIdx === BEATS.length - 1
  const coachOn = !isStatic && lastBeat && !interacted && !drag && trayIds.length > 0
  const [coach, setCoach] = useState<{ from: { x: number; y: number }; to: { x: number; y: number } } | null>(null)
  useEffect(() => {
    if (!coachOn) return
    const t = window.setTimeout(() => {
      const root = canvasRef.current
      const chip = root?.querySelector<HTMLElement>(`[data-chip="${trayIds[0]}"]`)
      const slot = root?.querySelector<HTMLElement>('[data-open-slot]')
      if (!chip || !slot) return
      const a = chip.getBoundingClientRect()
      const b = slot.getBoundingClientRect()
      setCoach({ from: toBoard(a.left + a.width / 2, a.top + a.height / 2), to: toBoard(b.left + b.width / 2, b.top + b.height / 2) })
    }, 700) // after the board has settled
    return () => window.clearTimeout(t)
  }, [coachOn, trayIds, toBoard])

  const skip = () => {
    const el = sectionRef.current
    if (!el) return
    // 'instant': the site's CSS smooth scrolling would otherwise play the whole story on the way past.
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + el.offsetHeight, behavior: 'instant' })
  }

  const jumpTo = (start: number) => {
    const el = sectionRef.current
    if (!el || isStatic) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: top + Math.min(start + 0.03, 1) * span, behavior: reduced ? 'auto' : 'smooth' })
  }

  // Scroll-linked pieces.
  const introOpacity = useRange(p, [0.015, 0.08], [1, 0])
  const introScale = useRange(p, [0, 0.08], [1, 0.92])
  const introY = useRange(p, [0, 0.08], [0, -60])
  const boardDim = useRange(p, [0, 0.08], [0.45, 1])
  const boardBlur = useRange(p, [0, 0.08], ['blur(2px)', 'blur(0px)'])
  const chromeOpacity = useRange(p, [0.2, 0.32], [0, 1])
  const barWidth = useRange(p, [0, 1], ['0%', '100%'])

  const phoneJob = JOBS.find((j) => j.id === selected) ?? JOBS[0]
  const wide = layout.kind === 'wide'
  const L = layout

  return (
    <section ref={sectionRef} aria-label="How Boomline runs a crane company's day" className="relative" style={{ height: isStatic ? undefined : '540vh' }}>
      <div className={isStatic ? 'relative flex min-h-[100svh] flex-col overflow-hidden' : 'sticky top-0 flex h-[100svh] flex-col overflow-hidden'}>
        {/* Backdrop */}
        <div className="pointer-events-none absolute inset-0 grid-bg mask-fade opacity-70" aria-hidden="true" />
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[70vh] w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,184,0,.12),transparent)]" aria-hidden="true" />

        {/* The hook: full screen, before the first scroll */}
        <motion.div
          style={isStatic ? undefined : { opacity: introOpacity, scale: introScale, y: introY, pointerEvents: intro ? 'auto' : 'none', visibility: prog > 0.1 ? 'hidden' : 'visible' }}
          className={isStatic ? 'relative z-20 px-6 pt-28 text-center' : 'absolute inset-0 z-20 flex flex-col items-center justify-center px-6 text-center'}
        >
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-5 rounded-full border border-white/15 bg-white/[.04] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/70 sm:text-xs sm:tracking-[0.18em]"
          >
            The operating system for crane rental
          </motion.p>
          <h1 className="max-w-6xl text-balance font-bold leading-[0.95] tracking-[-0.04em] text-white" style={{ fontSize: 'clamp(2.5rem, 6.4vw, 6.25rem)' }}>
            Stop running your crane company on
            <br />
            <RotatingWord still={isStatic || !intro} />
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg"
          >
            Dispatch, equipment, inspections, certifications and billing on one board, built with the people who run crane companies.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Button type="button" inline rounded onClick={onDemo} className="booking-action">
              Book a demo
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Button>
            {!isStatic && (
              <ScrollPrompt big text="Scroll to see how it works" onClick={() => jumpTo(BEATS[1].start - 0.02)} />
            )}
          </motion.div>

        </motion.div>
        {!isStatic && <PingRain on={intro && mounted} />}

        {/* Caption for the current scene */}
        <div className={isStatic ? 'relative z-10 mx-auto w-full max-w-6xl px-6 pt-8 sm:px-8' : 'relative z-10 mx-auto w-full max-w-6xl px-6 pt-20 sm:px-8 sm:pt-24'}>
          <div className={intro && !isStatic ? 'invisible' : ''} aria-live="polite">
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-yellow)]">
              Step {beatIdx + 1} of {BEATS.length} · {BEATS[beatIdx].label}
            </p>
            <div className="min-h-[3.6rem] max-w-2xl sm:min-h-[3.2rem]">
              <TypedCaption key={BEATS[beatIdx].caption} text={BEATS[beatIdx].caption} instant={isStatic} />
            </div>
          </div>
        </div>

        {/* The board */}
        <div ref={areaRef} className="relative z-0 mx-auto mt-3 w-full max-w-[1240px] flex-1 px-3 sm:px-6" style={{ minHeight: isStatic ? 520 : 0 }}>
          <motion.div
            className="absolute left-1/2 top-1/2"
            style={{ width: L.W * scale, height: L.H * scale, x: '-50%', y: '-50%', opacity: isStatic ? 1 : boardDim, filter: isStatic ? undefined : boardBlur, visibility: box ? 'visible' : 'hidden' }}
          >
            <div ref={canvasRef} style={{ width: L.W, height: L.H, transform: `scale(${scale})`, transformOrigin: 'top left', position: 'relative' }}>
              <motion.div style={{ x: boardX, position: 'absolute', inset: 0 }}>
                <motion.div style={{ position: 'absolute', left: L.header.x, top: L.header.y, width: L.header.w, height: L.header.h, opacity: chromeOpacity }}>
                  <DispatchHeader compact={!wide} enabled={formed} toSend={toSend} sent={sent} onSend={send} />
                </motion.div>
                <motion.div style={{ position: 'absolute', left: L.summary.x, top: L.summary.y, width: L.summary.w, height: L.summary.h, opacity: chromeOpacity }}>
                  <DispatchSummary compact={!wide} done={doneJobs} total={JOBS.length} open={openSlots} available={trayIds.length} />
                </motion.div>
                {DECOR.map((d, i) => <Decor key={d.id} d={d} rect={L.decor[i]} p={p} />)}
                {JOBS.map((job, i) => (
                  <FlyingCard
                    key={`${L.kind}-${job.id}`}
                    job={job}
                    i={i}
                    layout={L}
                    p={p}
                    intro={!isStatic}
                    interactive={formed && (wide || !phoneOpen)}
                    onActivate={(id) => !justDragged.current && activate(id)}
                    state={{
                      slots: rows[i],
                      sent,
                      field,
                      selected: selected === job.id,
                      dropTarget: drag?.moved ? drag.over === job.id : false,
                      armed: armed !== null,
                    }}
                  />
                ))}
                <motion.div style={{ position: 'absolute', left: L.tray.x, top: L.tray.y, width: L.tray.w, height: L.tray.h, opacity: chromeOpacity }}>
                  <motion.div
                    className="h-full"
                    animate={{ opacity: wide && phoneOpen ? 0 : 1 }}
                    transition={{ duration: 0.2 }}
                    style={{ pointerEvents: wide && phoneOpen ? 'none' : undefined }}
                    inert={wide && phoneOpen}
                  >
                  <CrewPanel
                    ids={trayIds}
                    armed={armed}
                    compact={!wide}
                    enabled={formed}
                    onChipPointerDown={onChipPointerDown}
                    onChipClick={(id) => {
                      if (justDragged.current) return
                      setInteracted(true)
                      setArmed((a) => (a === id ? null : id))
                    }}
                  />
                  </motion.div>
                </motion.div>
                {coachOn && coach && <Coach from={coach.from} to={coach.to} label={CREW[trayIds[0]].name} />}
                {drag?.moved && (
                  <div className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2" style={{ left: drag.x, top: drag.y }}>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-yellow)] bg-[#202829] py-1 pl-1 pr-3 text-[12px] font-medium text-white shadow-2xl">
                      <span className="grid h-[22px] w-[22px] place-items-center rounded-full bg-[var(--color-yellow)] text-[9px] font-bold text-[#161819]">{CREW[drag.id].initials}</span>
                      {CREW[drag.id].name}
                    </span>
                  </div>
                )}
              </motion.div>

              <AnimatePresence>
                {phoneOpen && (
                  <motion.div
                    key="phone"
                    initial={{ opacity: 0, y: 120, rotate: wide ? 4 : 0 }}
                    animate={{ opacity: 1, y: 0, rotate: 0 }}
                    exit={{ opacity: 0, y: 120 }}
                    transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                    className="absolute z-20"
                    style={{ left: L.phone.x, top: L.phone.y, width: L.phone.w, height: L.phone.h }}
                  >
                    <Phone
                      job={phoneJob}
                      crew={crewFor(phoneJob)}
                      sent={sent}
                      field={field}
                      notice={notice}
                      onClose={() => { setSelected(null); setClosedAuto(true) }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Skip the story */}
        {!isStatic && (
          <button
            type="button"
            onClick={skip}
            className="absolute right-4 top-[5.25rem] z-30 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-[#182021]/90 px-3 text-[12px] font-semibold text-white/80 hover:border-white/40 hover:text-white sm:right-8 sm:top-24"
          >
            Skip <ArrowDown size={13} />
          </button>
        )}

        {/* Nudge when the visitor stops partway */}
        {!isStatic && (
          <div className="pointer-events-none absolute inset-x-0 bottom-16 z-30 flex justify-center sm:bottom-20">
            <AnimatePresence>
              {!intro && idle && !drag && (!lastBeat || interacted) && (
                <div className="pointer-events-auto">
                  <ScrollPrompt
                    text={lastBeat ? 'Keep scrolling for the full platform' : `Keep scrolling · Next: ${BEATS[beatIdx + 1].label}`}
                    onClick={() => (lastBeat ? window.scrollBy({ top: window.innerHeight, behavior: 'smooth' }) : jumpTo(BEATS[beatIdx + 1].start))}
                  />
                </div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Scene rail */}
        {!isStatic && (
          <nav aria-label="Story scenes" className="relative z-10 mx-auto mb-3 w-full max-w-6xl px-6 sm:px-8">
            <div className="relative mb-2 h-[2px] overflow-hidden rounded-full bg-white/10">
              <motion.div className="absolute inset-y-0 left-0 bg-[var(--color-yellow)]" style={{ width: barWidth }} />
            </div>
            <ol className="flex justify-between gap-2">
              {BEATS.map((b, i) => (
                <li key={b.key}>
                  <button
                    type="button"
                    onClick={() => jumpTo(b.start)}
                    aria-current={i === beatIdx ? 'step' : undefined}
                    className={`cursor-pointer text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors sm:text-xs ${i === beatIdx ? 'text-[var(--color-yellow)]' : 'text-white/40 hover:text-white/80'}`}
                  >
                    <span className="sm:hidden">{String(i + 1).padStart(2, '0')}</span>
                    <span className="hidden sm:inline">{b.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
    </section>
  )
}
