import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  CircleCheck,
  ClipboardCheck,
  Clock,
  Construction,
  FileSignature,
  GripVertical,
  MapPin,
  PhoneMissed,
  Receipt,
  Send,
  TriangleAlert,
  X,
} from 'lucide-react'
import { useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { CREW, type Crew, type Job, type JobStatus } from './storyData'

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/* ------------------------------------------------------------------ */
/* Scrap faces: the mess before the board                              */
/* ------------------------------------------------------------------ */

export function ScrapFace({ job }: { job: Job }) {
  const { kind, lines, from } = job.scrap
  if (kind === 'sticky')
    return (
      <div className="h-full w-full rounded-sm bg-[#f6d365] p-4 text-[#3b2f00] shadow-[0_18px_40px_-12px_rgba(0,0,0,.7)]">
        <div className="mx-auto -mt-6 mb-2 h-4 w-16 rotate-2 bg-white/50" />
        {lines.map((l, i) => (
          <p key={l} className={cx('font-[var(--font-display)] italic leading-tight', i === 0 ? 'text-xl font-bold' : 'text-lg font-semibold')}>
            {l}
          </p>
        ))}
      </div>
    )
  if (kind === 'text')
    return (
      <div className="h-full w-full rounded-2xl border border-white/10 bg-[#1b2123] p-3 shadow-[0_18px_40px_-12px_rgba(0,0,0,.8)]">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-white/45">{from}</p>
        <p className="w-fit max-w-[92%] rounded-2xl rounded-bl-sm bg-[#3b3f42] px-3 py-2 text-[15px] leading-snug text-white">{lines[0]}</p>
        <p className="mt-1 text-[10px] text-white/35">Delivered 9:14 PM</p>
      </div>
    )
  if (kind === 'call')
    return (
      <div className="flex h-full w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#1b2123] p-4 shadow-[0_18px_40px_-12px_rgba(0,0,0,.8)]">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#ff4d4f]/15 text-[#ff6b6b]">
          <PhoneMissed size={20} />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-[#ff6b6b]">{lines[0]}</span>
          <span className="block truncate text-[13px] text-white/70">{lines[1]}</span>
          <span className="block text-[11px] text-white/40">{lines[2]}</span>
        </span>
      </div>
    )
  return (
    <div
      className="h-full w-full rounded-sm bg-[#f4f1ea] px-4 py-3 text-[#2b2b2b] shadow-[0_18px_40px_-12px_rgba(0,0,0,.7)]"
      style={{ backgroundImage: 'repeating-linear-gradient(#f4f1ea 0 23px, #c9d6e3 23px 24px)' }}
    >
      {lines.map((l) => (
        <p key={l} className="font-mono text-[13px] leading-6">{l}</p>
      ))}
    </div>
  )
}

export function DecorFace({ bg, fg, lines }: { bg: string; fg: string; lines: string[] }) {
  return (
    <div className="h-full w-full rounded-sm p-3 shadow-[0_18px_40px_-12px_rgba(0,0,0,.7)]" style={{ background: bg, color: fg }}>
      {lines.map((l, i) => (
        <p key={l} className={cx('font-[var(--font-display)] italic leading-tight', i === 0 ? 'text-base font-bold' : 'text-[15px] font-semibold')}>
          {l}
        </p>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Board pieces                                                        */
/* ------------------------------------------------------------------ */

const STATUS_ICON: Record<JobStatus['kind'], typeof Bell> = {
  inspection: ClipboardCheck,
  ticket: FileSignature,
  cert: TriangleAlert,
  invoice: Receipt,
}
const STATUS_TONE: Record<JobStatus['tone'], string> = {
  ok: 'bg-emerald-400/12 text-emerald-300 ring-emerald-400/25',
  warn: 'bg-amber-400/12 text-amber-300 ring-amber-400/30',
  info: 'bg-[var(--color-yellow-soft)] text-[var(--color-yellow)] ring-[var(--color-yellow)]/30',
}

export function StatusChip({ status, compact }: { status: JobStatus; compact?: boolean }) {
  const Icon = STATUS_ICON[status.kind]
  return (
    <span className={cx('inline-flex max-w-full items-center gap-1.5 rounded-full px-2 py-1 font-semibold ring-1', compact ? 'text-[10px]' : 'text-[11px]', STATUS_TONE[status.tone])}>
      <Icon size={compact ? 11 : 12} className="shrink-0" />
      <span className="truncate">{status.label}</span>
    </span>
  )
}

export function Avatar({ crew, size = 26, fresh }: { crew: Crew; size?: number; fresh?: boolean }) {
  return (
    <span
      title={`${crew.name} · ${crew.role}`}
      className={cx(
        'grid shrink-0 place-items-center rounded-full font-bold text-[#161819] ring-2 ring-[#1f2728]',
        fresh ? 'bg-[var(--color-yellow)]' : 'bg-[#cfd8d8]',
      )}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
    >
      {crew.initials}
    </span>
  )
}

export type CardState = {
  crew: string[]
  fresh: string[]
  sent: boolean
  showStatus: boolean
  selected: boolean
  dropTarget: boolean
  armed: boolean
}

export function CardFace({ job, compact, s }: { job: Job; compact: boolean; s: CardState }) {
  return (
    <div
      className={cx(
        'flex h-full w-full flex-col rounded-2xl border bg-[#1f2728] text-left transition-[border-color,box-shadow,transform] duration-200',
        compact ? 'p-3' : 'p-4',
        s.dropTarget
          ? 'border-[var(--color-yellow)] shadow-[0_0_0_4px_rgba(255,184,0,.18)]'
          : s.selected
            ? 'border-[var(--color-yellow)]/80 shadow-[0_20px_50px_-20px_rgba(255,184,0,.45)]'
            : s.armed
              ? 'border-dashed border-[var(--color-yellow)]/60'
              : 'border-white/10 shadow-[0_18px_40px_-18px_rgba(0,0,0,.8)] group-hover:border-white/25',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[12px] font-bold tabular-nums text-[var(--color-yellow)]">
          <Clock size={12} /> {job.time}
        </span>
        <AnimatePresence mode="popLayout" initial={false}>
          {s.sent ? (
            <motion.span key="s" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
              <CircleCheck size={11} /> Sent
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      <p className={cx('mt-1.5 font-semibold leading-tight text-white', compact ? 'text-[13px]' : 'text-[15px]')}>{job.title}</p>
      <p className="mt-1 flex items-center gap-1 text-[11px] text-white/50"><MapPin size={11} className="shrink-0" /><span className="truncate">{job.site}</span></p>
      <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-md bg-white/[.06] px-2 py-1 text-[11px] font-medium text-white/80">
        <Construction size={12} className="text-[var(--color-yellow)]" /> {job.crane}
      </p>

      <div className={cx('mt-auto', compact ? 'pt-2' : 'pt-3')}>
        {s.crew.length ? (
          <div className="flex flex-col gap-1.5">
            {s.crew.slice(0, compact ? 2 : 3).map((id) => (
              <motion.div key={id} layout initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2">
                <Avatar crew={CREW[id]} size={compact ? 20 : 24} fresh={s.fresh.includes(id)} />
                {!compact && (
                  <span className="min-w-0 text-[12px] leading-tight">
                    <span className="block truncate text-white/90">{CREW[id].name}</span>
                    <span className="block text-[10px] text-white/45">{CREW[id].role}</span>
                  </span>
                )}
                {compact && <span className="truncate text-[11px] text-white/80">{CREW[id].name.split(' ')[0]} · {CREW[id].role}</span>}
              </motion.div>
            ))}
            {compact && s.crew.length > 2 && <span className="text-[10px] text-white/45">+{s.crew.length - 2} more</span>}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-white/15 px-2 py-2 text-center text-[11px] text-white/40">Needs crew</p>
        )}
        <AnimatePresence>
          {s.showStatus && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2">
              <StatusChip status={job.status} compact={compact} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export function BoardHeader({
  compact,
  enabled,
  sent,
  onSend,
}: {
  compact: boolean
  enabled: boolean
  sent: boolean
  onSend: () => void
}) {
  const ready = !sent
  const label = sent ? 'Sent' : 'Send the day'
  return (
    <div className="flex h-full items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#182021] px-3">
      <div className="flex min-w-0 items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--color-yellow-soft)] text-[var(--color-yellow)]"><Send size={14} /></span>
        <span className={cx('font-semibold text-white', compact ? 'text-[13px]' : 'text-[15px]')}>Tomorrow&rsquo;s board</span>
      </div>
      <button
        type="button"
        disabled={!enabled || !ready}
        onClick={onSend}
        className={cx(
          'relative inline-flex items-center gap-1.5 rounded-full font-semibold transition-colors',
          compact ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2 text-[12px]',
          ready ? 'bg-[var(--color-yellow)] text-[#161819] hover:bg-[#ffd061]' : 'bg-emerald-400/15 text-emerald-300',
          enabled && ready ? 'cursor-pointer' : 'cursor-default',
        )}
      >
        {ready && enabled && <span className="absolute inset-0 animate-ping rounded-full bg-[var(--color-yellow)]/40" aria-hidden="true" />}
        {ready ? <Send size={12} /> : <CircleCheck size={13} />}
        <span className="relative">{label}</span>
      </button>
    </div>
  )
}

export function Tray({
  ids,
  armed,
  compact,
  enabled,
  onChipPointerDown,
  onChipClick,
}: {
  ids: string[]
  armed: string | null
  compact: boolean
  enabled: boolean
  onChipPointerDown: (id: string, e: ReactPointerEvent<HTMLButtonElement>) => void
  onChipClick: (id: string) => void
}) {
  return (
    <div className="flex h-full items-center gap-3 rounded-xl border border-dashed border-white/15 bg-white/[.02] px-3">
      <div className="shrink-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-white/50">Unassigned</p>
        <p className="text-[11px] text-white/40">{ids.length ? (compact ? 'Tap, then tap a job' : 'Drag onto a job') : 'Everyone is placed'}</p>
      </div>
      <div className="flex min-w-0 flex-1 flex-wrap gap-2">
        {ids.map((id) => {
          const c = CREW[id]
          return (
            <button
              key={id}
              type="button"
              disabled={!enabled}
              aria-pressed={armed === id}
              onPointerDown={(e) => onChipPointerDown(id, e)}
              onClick={() => onChipClick(id)}
              style={{ touchAction: 'none' }}
              className={cx(
                'inline-flex select-none items-center gap-1.5 rounded-full border py-1 pl-1 pr-3 text-[12px] font-medium transition-colors',
                enabled ? 'cursor-grab active:cursor-grabbing' : 'cursor-default',
                armed === id ? 'border-[var(--color-yellow)] bg-[var(--color-yellow-soft)] text-white' : 'border-white/15 bg-[#202829] text-white/85 hover:border-white/35',
              )}
            >
              <Avatar crew={c} size={22} fresh />
              {compact ? c.name.split(' ')[0] : c.name}
              <span className="text-white/45">· {c.role}</span>
              {!compact && <GripVertical size={12} className="text-white/30" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* The operator's phone                                                */
/* ------------------------------------------------------------------ */

export function Phone({
  job,
  crew,
  sent,
  field,
  notice,
  onClose,
}: {
  job: Job
  crew: string[]
  sent: boolean
  field: boolean
  notice: string | null
  onClose?: () => void
}) {
  return (
    <div className="relative h-full w-full rounded-[2.4rem] bg-[#0b0f10] p-[9px] shadow-[0_40px_80px_-30px_rgba(0,0,0,.9),inset_0_0_0_1.5px_rgba(255,255,255,.14)]">
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[1.9rem] bg-[#121819]">
        <div className="flex items-center justify-between px-5 pt-2.5 text-[11px] font-semibold text-white/80">
          <span>6:02</span>
          <span className="h-[18px] w-[70px] rounded-full bg-black" />
          <span className="tabular-nums">87%</span>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close phone preview"
            className="absolute right-3 top-9 z-10 grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white/80">
            <X size={14} />
          </button>
        )}
        <div className="px-4 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-white/40">My Jobs</p>
          <p className="font-[var(--font-display)] text-xl font-bold text-white">Tomorrow</p>
        </div>

        <AnimatePresence>
          {notice && (
            <motion.div
              key={notice}
              initial={{ y: -60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -60, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="absolute inset-x-2 top-8 z-20 flex items-center gap-2 rounded-2xl bg-[#2a3233]/95 p-2.5 shadow-lg ring-1 ring-white/10 backdrop-blur"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[var(--color-yellow)] text-[#161819]"><Bell size={15} /></span>
              <span className="min-w-0 text-[11px] leading-tight">
                <span className="block font-semibold text-white">{notice}</span>
                <span className="block truncate text-white/60">{job.title} · {job.time}</span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 overflow-hidden px-3 pt-3">
          {sent ? (
            <motion.div key={job.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-[#1f2728] p-3 ring-1 ring-white/10">
              <p className="text-[12px] font-bold text-[var(--color-yellow)]">{job.time}</p>
              <p className="text-[15px] font-semibold leading-tight text-white">{job.title}</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-white/55"><MapPin size={11} /> {job.site}</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-white/55"><Construction size={11} /> {job.crane}</p>
              <div className="mt-3 flex -space-x-1.5">
                {crew.map((id) => <Avatar key={id} crew={CREW[id]} size={20} />)}
              </div>
              <span className="mt-3 block rounded-full bg-[var(--color-yellow)] py-1.5 text-center text-[11px] font-bold text-[#161819]">Accept</span>
            </motion.div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-white/15 p-4 text-center text-[12px] text-white/45">
              Nothing sent for tomorrow yet.
              <span className="mt-1 block text-white/30">Press Send the day.</span>
            </div>
          )}

          <AnimatePresence>
            {sent && field && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 space-y-1.5">
                {[
                  { icon: ClipboardCheck, text: 'Daily inspection', done: 'Submitted' },
                  { icon: FileSignature, text: 'Field ticket', done: 'Signed' },
                ].map((r) => (
                  <div key={r.text} className="flex items-center justify-between rounded-xl bg-[#1f2728] px-3 py-2 text-[11px] ring-1 ring-white/10">
                    <span className="flex items-center gap-1.5 text-white/85"><r.icon size={12} /> {r.text}</span>
                    <span className="flex items-center gap-1 font-semibold text-emerald-300"><CircleCheck size={11} /> {r.done}</span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="mx-auto mb-2 mt-2 h-1 w-24 rounded-full bg-white/30" />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Captions                                                            */
/* ------------------------------------------------------------------ */

export function TypedCaption({ text, instant }: { text: string; instant: boolean }) {
  const [n, setN] = useState(instant ? text.length : 0)
  // The parent keys this by text, so each caption starts from zero.
  useEffect(() => {
    if (instant) return
    const id = window.setInterval(() => {
      setN((v) => {
        if (v >= text.length) {
          window.clearInterval(id)
          return v
        }
        return v + 1
      })
    }, 18)
    return () => window.clearInterval(id)
  }, [text, instant])
  return (
    <p className="text-lg leading-snug text-white/85 sm:text-xl">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.slice(0, instant ? text.length : n)}
        {!instant && n < text.length && <span className="ml-0.5 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-[var(--color-yellow)]" />}
        <span className="invisible">{text.slice(instant ? text.length : n)}</span>
      </span>
    </p>
  )
}
