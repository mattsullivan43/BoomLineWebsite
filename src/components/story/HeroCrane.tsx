import { motion, type MotionValue } from 'framer-motion'

// The opening crane: a cut-out photo on black with live readouts pinned to it.
//
// The image is picked up by name from src/assets:
//   hero-crane.webp / .png / .jpg        the licensed image, committed and shipped
//   hero-crane.local.png (git-ignored)   a stand-in for local preview only
// With neither present the opening shows the headline alone.
const found = import.meta.glob('../../assets/hero-crane*.{webp,png,jpg}', { eager: true, import: 'default' }) as Record<string, string>
const SRC = Object.entries(found).sort(([a], [b]) => Number(a.includes('.local.')) - Number(b.includes('.local.')))[0]?.[1]

// Anchor and card positions are percentages of the image box. Tune them to the
// final photo: anchors sit on the boom, the cabs and the wheels.
type Readout = { at: [number, number]; card: [number, number]; label: string; value: string; ok?: boolean }
const READOUTS: Readout[] = [
  { at: [46, 27], card: [30, -8], label: 'Daily inspection', value: 'Submitted 5:41 AM', ok: true },
  { at: [74, 48], card: [62, 6], label: 'Operator', value: 'Drew Lane · card valid', ok: true },
  { at: [30, 70], card: [-6, 90], label: 'Dispatched', value: 'Riverfront steel · 6:00 AM' },
  { at: [82, 88], card: [58, 99], label: 'Service', value: '42 hrs to next' },
]

export default function HeroCrane({ animate, compact, overlay }: { animate: boolean; compact: boolean; overlay?: MotionValue<number> }) {
  if (!SRC) return null
  return (
    <motion.div
      className="relative aspect-[8/5] w-full"
      // Drives in from the right, brakes, and settles on its suspension
      initial={animate ? { x: '75vw' } : false}
      animate={{ x: ['75vw', '-1.5%', '0%'], rotate: [0, -0.6, 0] }}
      transition={{ duration: 2.4, delay: 0.2, times: [0, 0.8, 1], ease: ['easeOut', 'easeInOut'] }}
      aria-hidden="true"
    >
      {/* Page colour under the photo, so its black background blends away (lighten) */}
      <div className="absolute inset-0 bg-[var(--color-bg)]" />
      {/* Warm light behind the crane */}
      <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(255,184,0,.22),transparent)] blur-2xl" />
      {/* Black background drops out against the page */}
      <img
        src={SRC}
        alt=""
        draggable={false}
        className="relative h-full w-full select-none object-contain mix-blend-lighten [mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,#000_70%,transparent_100%)]"
      />
      {!compact && (
        <motion.div className="pointer-events-none absolute inset-0" style={overlay ? { opacity: overlay } : undefined}>
        <>
          <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
            {READOUTS.map((r, i) => (
              <motion.line
                key={r.label}
                x1={r.at[0]}
                y1={r.at[1]}
                x2={r.card[0] + 7}
                y2={r.card[1] + 3}
                stroke="#ffb800"
                strokeOpacity={0.6}
                strokeDasharray="3 4"
                vectorEffect="non-scaling-stroke"
                initial={animate ? { pathLength: 0 } : false}
                animate={{ pathLength: 1 }}
                transition={{ delay: 2.2 + i * 0.3, duration: 0.5 }}
              />
            ))}
          </svg>
          {READOUTS.map((r, i) => (
            <div key={r.label}>
              <span className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-yellow)] shadow-[0_0_12px_rgba(255,184,0,.9)]" style={{ left: `${r.at[0]}%`, top: `${r.at[1]}%` }}>
                <motion.span
                  className="absolute inset-0 rounded-full border border-[var(--color-yellow)]"
                  animate={animate ? { scale: [1, 3.2], opacity: [0.9, 0] } : undefined}
                  transition={{ repeat: Infinity, duration: 2, delay: i * 0.45 }}
                />
              </span>
              <motion.div
                className="absolute w-max min-w-[11.5rem] rounded-lg border border-[var(--color-yellow)]/35 bg-[#0d1314]/85 px-3 py-2 backdrop-blur-sm"
                style={{ left: `${r.card[0]}%`, top: `${r.card[1]}%` }}
                initial={animate ? { opacity: 0, y: 8 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.4 + i * 0.3, duration: 0.5 }}
              >
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-yellow)]">{r.label}</span>
                <span className="flex items-center gap-1.5 text-[13px] font-semibold text-white">
                  {r.ok && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />}
                  {r.value}
                </span>
              </motion.div>
            </div>
          ))}
        </>
        </motion.div>
      )}
    </motion.div>
  )
}
