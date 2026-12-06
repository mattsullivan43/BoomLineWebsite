import { Button } from 'konsta/react'
import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Send, CheckCircle2, Loader2 } from 'lucide-react'

const WEB3FORMS_ACCESS_KEY = '97f818eb-e4a2-42b7-ac4b-9b24d2d4588f'
const ENDPOINT = 'https://api.web3forms.com/submit'
// Boomline CRM: each request becomes a Lead card in our Sales pipeline. The
// extra answers (role, location, cranes, employees, software) go in the card's Notes.
// Keep prior destinations for retries of requests queued before the staging switch.
const PREVIOUS_CRM_URL = 'https://api.boomline.app/api/widget/lead'
const LEGACY_INTAKE_URL = 'https://0jfeh75ble.execute-api.us-east-1.amazonaws.com/intake'
const CRM_LEAD_URL = 'https://api-staging.boomline.app/api/widget/lead'
const CRM_WIDGET_KEY = 'pk_291f9be7324e9c470696f9030568df8f'
const PENDING_KEY = 'boomline_pending_demo_requests'

// Older entries without a URL belonged to the retired sales app.
type Pending = { url?: string; body: Record<string, string>; at: number }

function readPending(): Pending[] {
  try {
    const items = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]') as Pending[]
    // Keep at most a week of unsent requests
    return items.filter((p) => Date.now() - p.at < 7 * 86_400_000).slice(-10)
  } catch {
    return []
  }
}

function writePending(items: Pending[]) {
  try {
    if (items.length) localStorage.setItem(PENDING_KEY, JSON.stringify(items))
    else localStorage.removeItem(PENDING_KEY)
  } catch {
    // Storage unavailable: Web3Forms still delivered the request by email
  }
}

/** True when delivered, or rejected as invalid (no point retrying). False means retry later. */
async function postJson(url: string, body: Record<string, string>): Promise<boolean> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
    })
    return res.ok || (res.status >= 400 && res.status < 500 && res.status !== 429)
  } catch {
    return false
  }
}

async function sendWithRetry(url: string, body: Record<string, string>) {
  if (!(await postJson(url, body))) writePending([...readPending(), { url, body, at: Date.now() }])
}

async function retryPending() {
  const pending = readPending()
  if (!pending.length) return
  const stillPending: Pending[] = []
  for (const p of pending) {
    const destination = p.url ?? LEGACY_INTAKE_URL
    if (![CRM_LEAD_URL, PREVIOUS_CRM_URL, LEGACY_INTAKE_URL].includes(destination)) continue
    if (!(await postJson(destination, p.body))) stillPending.push(p)
  }
  writePending(stillPending)
}

type FormState = {
  firstName: string
  lastName: string
  email: string
  company: string
  phone: string
  role: string
  location: string
  craneCount: string
  employeeCount: string
  currentSoftware: string
}

const initial: FormState = {
  firstName: '',
  lastName: '',
  email: '',
  company: '',
  phone: '',
  role: '',
  location: '',
  craneCount: '',
  employeeCount: '',
  currentSoftware: '',
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

export default function DemoModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  const [step, setStep] = useState<1 | 2>(1)
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (isOpen) heading.current?.focus()
  }, [isOpen, step])
  const [form, setForm] = useState<FormState>(initial)
  const [status, setStatus] = useState<Status>('idle')
  const [errorMsg, setErrorMsg] = useState<string>('')
  // Honeypot: hidden from people, bots fill it in
  const [honeypot, setHoneypot] = useState('')

  // Retry any request that couldn't reach the intake on an earlier visit
  useEffect(() => {
    retryPending()
  }, [])

  useEffect(() => {
    if (!isOpen) {
      setStep(1)
      setForm(initial)
      setStatus('idle')
      setErrorMsg('')
      setHoneypot('')
    }
  }, [isOpen])

  // Lock body scroll + ESC to close while open
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose])

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((s) => ({ ...s, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (step === 1) {
      setStep(2)
      return
    }
    // Bot filled the hidden field: show success, send nothing
    if (honeypot) {
      setStatus('success')
      return
    }
    setStatus('submitting')
    setErrorMsg('')

    const fullName = `${form.firstName} ${form.lastName}`.trim()

    void sendWithRetry(CRM_LEAD_URL, {
      key: CRM_WIDGET_KEY,
      name: fullName,
      company: form.company,
      phone: form.phone,
      email: form.email,
      message: [
        `Role: ${form.role}`,
        `Location: ${form.location}`,
        `Number of cranes: ${form.craneCount}`,
        `Number of employees: ${form.employeeCount}`,
        `Current software: ${form.currentSoftware}`,
        'Source: boomline.co demo form',
      ].join('\n'),
      website: honeypot,
    })

    const payload = {
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: 'Demo Request — Boomline',
      from_name: fullName,
      'First Name': form.firstName,
      'Last Name': form.lastName,
      Email: form.email,
      Company: form.company,
      Phone: form.phone,
      Role: form.role,
      Location: form.location,
      'Number of Cranes': form.craneCount,
      'Number of Employees': form.employeeCount,
      'Current Software': form.currentSoftware,
    }

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to submit. Try again.')
      }
      setStatus('success')
    } catch (err) {
      setStatus('error')
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit.')
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.99, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-t-3xl sm:rounded-2xl border border-white/10 bg-[var(--color-bg-2)] p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.7)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-3 right-3 w-11 h-11 rounded-full bg-white/5 flex items-center justify-center text-white/75 hover:text-white hover:bg-white/5 transition-colors z-10"
            >
              <X size={20} />
            </button>

            {status === 'success' ? (
              <SuccessState onClose={onClose} />
            ) : (
              <>
                <div className="mb-4 pr-10">
                  <h3
                    id="demo-modal-title" ref={heading} tabIndex={-1}
                    className="text-2xl font-bold tracking-tight text-white outline-none"
                  >
                    {step === 1 ? 'Your contact details' : 'Tell us about your operation.'}
                    <span className="sr-only"> — Step {step} of 2</span>
                  </h3>
                  <p className="mt-2 text-sm text-white/55">
                    We&rsquo;ll respond within one business day to set up a
                    platform walkthrough.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                  <div aria-hidden="true" className="sr-only">
                    <label>
                      Leave this field empty
                      <input
                        type="text"
                        name="hp_field_x"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </label>
                  </div>
                  <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-white/15">
                    <div className={`h-full w-1/2 rounded-full bg-[var(--color-yellow)] transition-transform duration-300 ease-out motion-reduce:transition-none ${step === 2 ? 'translate-x-full' : ''}`} />
                  </div>
                  <div className="overflow-hidden">
                    <div className={`flex transition-transform duration-300 ease-out motion-reduce:transition-none ${step === 2 ? '-translate-x-full' : ''}`}>
                      <fieldset aria-label="Contact details" disabled={step !== 1} inert={step !== 1} aria-hidden={step !== 1} className="grid w-full min-w-0 flex-none content-start grid-cols-2 gap-x-3 gap-y-2.5">
                      <Field
                        label="First name"
                        value={form.firstName}
                        onChange={(v) => update('firstName', v)}
                        required
                        autoComplete="given-name"
                        disabled={status === 'submitting'}
                      />
                      <Field
                        label="Last name"
                        value={form.lastName}
                        onChange={(v) => update('lastName', v)}
                        required
                        autoComplete="family-name"
                        disabled={status === 'submitting'}
                      />
                      <Field wide
                        label="Work email"
                        type="email"
                        value={form.email}
                        onChange={(v) => update('email', v)}
                        required
                        autoComplete="email"
                        disabled={status === 'submitting'}
                      />
                      <Field
                        label="Company"
                        value={form.company}
                        onChange={(v) => update('company', v)}
                        required
                        autoComplete="organization"
                        disabled={status === 'submitting'}
                      />
                      <Field
                        label="Phone"
                        type="tel"
                        value={form.phone}
                        onChange={(v) => update('phone', v)}
                        required
                        autoComplete="tel"
                        disabled={status === 'submitting'}
                      />
                      </fieldset>
                      <fieldset aria-label="Operation details" disabled={step !== 2} inert={step !== 2} aria-hidden={step !== 2} className="grid w-full min-w-0 flex-none content-start grid-cols-2 gap-x-3 gap-y-2.5">
                      <Field
                        label="Your role"
                        value={form.role}
                        onChange={(v) => update('role', v)}
                        required
                        autoComplete="organization-title"
                        placeholder="e.g. Owner"
                        disabled={status === 'submitting'}
                      />
                      <Field
                        label="State / region"
                        value={form.location}
                        onChange={(v) => update('location', v)}
                        required
                        autoComplete="address-level1"
                        disabled={status === 'submitting'}
                      />
                      <Field
                        label="Number of cranes"
                        wholeNumber
                        value={form.craneCount}
                        onChange={(v) => update('craneCount', v)}
                        required
                        disabled={status === 'submitting'}
                      />
                      <Field
                        label="Number of employees"
                        wholeNumber
                        value={form.employeeCount}
                        onChange={(v) => update('employeeCount', v)}
                        required
                        disabled={status === 'submitting'}
                      />
                      <Field wide
                        label="What do you use today to run your operation?"
                        value={form.currentSoftware}
                        onChange={(v) => update('currentSoftware', v)}
                        required
                        placeholder="e.g. Spreadsheets, whiteboard, other software"
                        disabled={status === 'submitting'}
                      />
                      </fieldset>
                    </div>
                  </div>

                  {status === 'error' && (
                    <div className="text-sm text-rose-400 bg-rose-400/10 border border-rose-400/20 rounded-lg px-3 py-2">
                      {errorMsg}
                    </div>
                  )}

                  <div className="mt-1 flex items-center gap-3">
                    {step === 2 && <button type="button" className="secondary-action" disabled={status === 'submitting'} onClick={() => { setErrorMsg(''); setStatus('idle'); setStep(1) }}>Back</button>}
                  <Button rounded large
                    type="submit"
                    disabled={status === 'submitting'}
                    className="booking-action flex-1 disabled:opacity-60"
                  >
                    {step === 1 ? 'Continue' : status === 'submitting' ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send request
                        <Send size={14} />
                      </>
                    )}
                  </Button>
                  </div>

                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Field({
  wide,
  label,
  value,
  onChange,
  type = 'text',
  wholeNumber,
  required,
  autoComplete,
  placeholder,
  disabled,
}: {
  wide?: boolean
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  wholeNumber?: boolean
  required?: boolean
  autoComplete?: string
  placeholder?: string
  disabled?: boolean
}) {
  return (
    <label className={`flex min-w-0 flex-col gap-1 ${wide ? 'col-span-2' : ''}`}>
      <span className="font-medium text-sm text-white/65">
        {label}
        {required && <span className="text-[var(--color-yellow)] ml-1">*</span>}
      </span>
      <input
        type={type}
        inputMode={wholeNumber ? 'numeric' : undefined}
        pattern={wholeNumber ? '[0-9]+' : undefined}
        title={wholeNumber ? 'Enter a whole number using digits only.' : undefined}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full min-w-0 h-11 px-3 rounded-lg border border-white/10 bg-white/[0.03] text-base text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--color-yellow)]/40 focus:bg-white/[0.05] transition-colors disabled:opacity-50"
      />
    </label>
  )
}

function SuccessState({ onClose }: { onClose: () => void }) {
  return (
    <div className="text-center py-6">
      <div className="w-14 h-14 rounded-full bg-emerald-400/15 border border-emerald-400/30 mx-auto flex items-center justify-center mb-4">
        <CheckCircle2 size={26} className="text-emerald-400" />
      </div>
      <h3 id="demo-modal-title" className="text-2xl font-bold text-white mb-2">Request sent</h3>
      <p className="text-sm text-white/55 max-w-xs mx-auto">
        Thanks for reaching out. Our team will call within one business day
        to learn about your workflow and schedule your demo.
      </p>
      <button
        type="button"
        onClick={onClose}
        className="mt-7 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white/80 hover:text-white border border-white/15 hover:border-white/30 rounded-lg transition-colors"
      >
        Close
      </button>
    </div>
  )
}
