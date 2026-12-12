import { AnimatePresence, motion } from 'framer-motion'
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ClipboardCheck,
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
import { CREW, type Crew, type CrewRole, type Job, type JobStatus } from './storyData'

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

export type RowSlot = { role: CrewRole; crew: string | null; fresh: boolean }

export type RowState = {
  slots: RowSlot[]
  sent: boolean
  field: boolean
  selected: boolean
  dropTarget: boolean
  armed: boolean
}

function TimeBox({ job, compact }: { job: Job; compact: boolean }) {
  return (
    <span className={cx('grid shrink-0 place-items-center rounded-xl bg-black/35 font-mono leading-none text-white', compact ? 'h-10 w-11' : 'h-14 w-14')}>
      <span className="text-center">
        <span className={cx('block font-bold', compact ? 'text-[13px]' : 'text-[16px]')}>{job.time}</span>
        <span className="mt-1 block text-[9px] text-white/50">{job.ampm}</span>
      </span>
    </span>
  )
}

function SlotBox({
  label,
  value,
  open,
  fresh,
  compact,
  openFor,
  grow,
}: {
  label: string
  value: string
  open?: boolean
  fresh?: boolean
  compact: boolean
  openFor?: string
  grow?: boolean
}) {
  return (
    <span
      data-open-slot={openFor}
      className={cx(
        'flex min-w-0 flex-col justify-center rounded-xl border',
        compact ? 'h-[42px] px-2' : 'h-[58px] px-3',
        grow ? 'flex-[1.35]' : 'flex-1',
        open ? 'border-dashed border-[var(--color-yellow)]/75 bg-[var(--color-yellow)]/[.09]' : 'border-white/12 bg-[#121819]',
      )}
    >
      <span className={cx('truncate text-[9px] font-bold uppercase tracking-wide', open ? 'text-[var(--color-yellow)]' : 'text-white/45')}>{label}</span>
      <span className={cx('truncate font-semibold', compact ? 'text-[11px]' : 'text-[13px]', open ? 'text-white/85' : fresh ? 'text-[var(--color-yellow)]' : 'text-white')}>
        {open ? '+ Assign' : value}
      </span>
    </span>
  )
}

function RowStatus({ job, s, compact }: { job: Job; s: RowState; compact: boolean }) {
  const open = s.slots.filter((x) => !x.crew).length
  const pill = (cls: string, text: string, key: string) => (
    <motion.span key={key} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
      className={cx('inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 font-semibold', compact ? 'text-[9px]' : 'text-[10px]', cls)}>
      {text}
    </motion.span>
  )
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {s.sent && s.field ? (
        <motion.span key="f" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}><StatusChip status={job.status} compact /></motion.span>
      ) : open ? (
        pill('bg-[#ff4d4f]/15 text-[#ff7b7b]', `Not ready, ${open} open`, 'n' + open)
      ) : s.sent ? (
        pill('bg-emerald-400/15 text-emerald-300', 'Sent', 's')
      ) : (
        pill('bg-emerald-400/15 text-emerald-300', 'Ready', 'r')
      )}
    </AnimatePresence>
  )
}

/** One job, laid out like a row on Daily Dispatch. */
export function JobRow({ job, compact, s }: { job: Job; compact: boolean; s: RowState }) {
  const firstOpen = s.slots.findIndex((x) => !x.crew)
  const frame = cx(
    'h-full w-full rounded-2xl border bg-[#182021] text-left transition-[border-color,box-shadow] duration-200',
    s.dropTarget
      ? 'border-[var(--color-yellow)] shadow-[0_0_0_4px_rgba(255,184,0,.18)]'
      : s.selected
        ? 'border-[var(--color-yellow)]/80 shadow-[0_20px_50px_-24px_rgba(255,184,0,.5)]'
        : s.armed
          ? 'border-dashed border-[var(--color-yellow)]/60'
          : 'border-white/10 shadow-[0_18px_40px_-22px_rgba(0,0,0,.8)] group-hover:border-white/25',
  )
  const slots = s.slots.map((slot, i) => (
    <SlotBox key={i} label={slot.role} value={slot.crew ? CREW[slot.crew].name : ''} open={!slot.crew} fresh={slot.fresh}
      compact={compact} openFor={i === firstOpen ? job.id : undefined} />
  ))
  if (compact)
    return (
      <div className={cx(frame, 'flex flex-col gap-2 p-2.5')}>
        <div className="flex items-start gap-2">
          <TimeBox job={job} compact />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold leading-tight text-white">{job.title}</p>
            <p className="truncate text-[10px] text-white/50">{job.site}</p>
          </div>
          <div className="shrink-0"><RowStatus job={job} s={s} compact /></div>
        </div>
        <div className="flex gap-1.5">
          <SlotBox label="Crane" value={job.unit.split(' · ')[0]} compact grow />
          {slots}
        </div>
      </div>
    )
  return (
    <div className={cx(frame, 'flex items-center gap-3 px-3')}>
      <TimeBox job={job} compact={false} />
      <div className="w-[170px] min-w-0 shrink-0">
        <p className="truncate text-[14px] font-semibold leading-tight text-white">{job.title}</p>
        <p className="mb-1 truncate text-[11px] text-white/50">{job.site}</p>
        <RowStatus job={job} s={s} compact={false} />
      </div>
      <div className="flex min-w-0 flex-1 gap-2">
        <SlotBox label="Crane" value={job.unit} compact={false} grow />
        {slots}
        {s.slots.length < 2 && <span className="flex-1" />}
      </div>
    </div>
  )
}

export function DispatchHeader({
  compact,
  enabled,
  toSend,
  sent,
  onSend,
}: {
  compact: boolean
  enabled: boolean
  toSend: number
  sent: boolean
  onSend: () => void
}) {
  const ready = toSend > 0
  const button = (
    <button
      type="button"
      disabled={!enabled || !ready}
      onClick={onSend}
      className={cx(
        'relative inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition-colors',
        compact ? 'h-9 w-full text-[12px]' : 'h-10 px-4 text-[13px]',
        ready ? 'bg-[var(--color-yellow)] text-[#161819] hover:bg-[#ffd061]' : sent ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/[.06] text-white/40',
        enabled && ready ? 'cursor-pointer' : 'cursor-default',
      )}
    >
      {ready && enabled && <span className="absolute inset-0 animate-ping rounded-xl bg-[var(--color-yellow)]/35" aria-hidden="true" />}
      {ready || !sent ? <Send size={14} /> : <CircleCheck size={14} />}
      <span className="relative">{ready ? `Send ${toSend} notification${toSend === 1 ? '' : 's'}` : sent ? 'Notifications sent' : 'Send notifications'}</span>
    </button>
  )
  const title = (
    <span className="flex items-center gap-2 text-white">
      <Send size={compact ? 18 : 22} />
      <span className={cx('font-[var(--font-display)] font-bold tracking-tight', compact ? 'text-[20px]' : 'text-[26px]')}>Daily Dispatch</span>
    </span>
  )
  if (compact)
    return (
      <div className="flex h-full flex-col justify-between gap-2">
        <div className="flex items-center justify-between">
          {title}
          <span className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-white/75">Tomorrow</span>
        </div>
        {button}
      </div>
    )
  return (
    <div className="flex h-full items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        {title}
        <span className="flex items-center gap-2 rounded-xl border border-white/15 px-3 py-1.5 text-[12px] text-white/80"><ChevronLeft size={13} /> Tomorrow <ChevronRight size={13} /></span>
        <span className="flex overflow-hidden rounded-xl border border-white/15 text-[12px]">
          <span className="bg-[var(--color-yellow)] px-3 py-1.5 font-semibold text-[#161819]">Jobs</span>
          <span className="px-3 py-1.5 text-white/60">Crew</span>
          <span className="px-3 py-1.5 text-white/60">Week</span>
        </span>
      </div>
      {button}
    </div>
  )
}

export function DispatchSummary({ compact, done, total, open, available }: { compact: boolean; done: number; total: number; open: number; available: number }) {
  const chip = (cls: string, text: string) => <span className={cx('rounded-full px-2.5 py-1 font-semibold', compact ? 'text-[9px]' : 'text-[11px]', cls)}>{text}</span>
  return (
    <div className={cx('flex h-full items-center gap-4 rounded-2xl border border-white/10 bg-[#182021]', compact ? 'px-3' : 'px-4')}>
      <div className="min-w-0 flex-1">
        <p className="text-white">
          <span className={cx('font-bold', compact ? 'text-[15px]' : 'text-[19px]')}>{done} of {total}</span>
          <span className={cx('ml-1.5 text-white/55', compact ? 'text-[10px]' : 'text-[12px]')}>{compact ? 'dispatched' : 'jobs fully dispatched'}</span>
        </p>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
          <motion.div className="h-full rounded-full bg-[var(--color-yellow)]" animate={{ width: `${(done / total) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
        </div>
      </div>
      <div className={cx('flex shrink-0 gap-1.5', compact && 'flex-col items-end')}>
        {chip(open ? 'bg-[#ff4d4f]/15 text-[#ff7b7b]' : 'bg-emerald-400/15 text-emerald-300', `${open} crew slot${open === 1 ? '' : 's'} open`)}
        {!compact && chip('bg-emerald-400/15 text-emerald-300', `${available} crew available`)}
      </div>
    </div>
  )
}

/** Available crew, like the panel at the side of Daily Dispatch. */
export function CrewPanel({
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
  const chip = (id: string) => {
    const c = CREW[id]
    return (
      <button
        key={id}
        data-chip={id}
        type="button"
        disabled={!enabled}
        aria-pressed={armed === id}
        aria-label={`${c.name}, ${c.role}`}
        onPointerDown={(e) => onChipPointerDown(id, e)}
        onClick={() => onChipClick(id)}
        style={{ touchAction: 'none' }}
        className={cx(
          'flex select-none items-center gap-2 rounded-xl border text-left transition-colors',
          compact ? 'px-2 py-1.5' : 'w-full px-3 py-2.5',
          enabled ? 'cursor-grab active:cursor-grabbing' : 'cursor-default',
          armed === id ? 'border-[var(--color-yellow)] bg-[var(--color-yellow-soft)]' : 'border-transparent bg-white/[.03] hover:border-white/20',
        )}
      >
        <span className="h-7 w-1 shrink-0 rounded-full bg-[var(--color-yellow)]/70" />
        <span className="min-w-0 flex-1">
          <span className={cx('block truncate font-semibold text-white', compact ? 'text-[11px]' : 'text-[13px]')}>{c.name}</span>
          <span className="block text-[10px] text-white/45">{c.role}</span>
        </span>
        {!compact && <GripVertical size={14} className="text-white/30" />}
      </button>
    )
  }
  if (compact)
    return (
      <div className="flex h-full items-center gap-2 rounded-2xl border border-white/10 bg-[#182021] px-3">
        <div className="w-[92px] shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--color-yellow)]">Available · {ids.length}</p>
          <p className="text-[10px] leading-tight text-white/45">{ids.length ? 'Tap a name, then a job' : 'Everyone is placed'}</p>
        </div>
        <div className="flex min-w-0 flex-1 gap-1.5">{ids.map(chip)}</div>
      </div>
    )
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#182021]">
      <div className="grid grid-cols-3 border-b border-white/10 text-center text-[12px]">
        <span className="border-b-2 border-[var(--color-yellow)] py-2.5 font-semibold text-white">Crew · {ids.length}</span>
        <span className="py-2.5 text-white/50">Cranes</span>
        <span className="py-2.5 text-white/50">Equipment</span>
      </div>
      <div className="flex items-center justify-between px-4 pb-2 pt-3">
        <span className="text-[11px] font-bold uppercase tracking-wide text-[var(--color-yellow)]">Available · {ids.length}</span>
        <span className="text-[11px] text-white/45">Drag onto a slot</span>
      </div>
      <div className="flex-1 space-y-1.5 px-3">
        {ids.length ? ids.map(chip) : <p className="px-1 py-6 text-center text-[12px] text-white/45">Everyone is placed.</p>}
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
              <p className="mt-1 flex items-center gap-1 text-[11px] text-white/55"><Construction size={11} /> {job.unit}</p>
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
                  { icon: ClipboardCheck, text: 'Inspection', done: 'Submitted' },
                  { icon: FileSignature, text: 'Field ticket', done: 'Signed' },
                ].map((r) => (
                  <div key={r.text} className="flex items-center justify-between rounded-xl bg-[#1f2728] px-3 py-2 text-[11px] ring-1 ring-white/10">
                    <span className="flex items-center gap-1.5 whitespace-nowrap text-white/85"><r.icon size={12} /> {r.text}</span>
                    <span className="flex items-center gap-1 whitespace-nowrap font-semibold text-emerald-300"><CircleCheck size={11} /> {r.done}</span>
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
