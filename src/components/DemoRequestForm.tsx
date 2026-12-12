import { Button } from 'konsta/react'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'

// The demo request: saves the lead to Boomline Sales (signed relay, Turnstile
// proof), then emails a copy. Moved from the old pop-up so the /demo page and
// anything else that asks for a demo send leads the same way.
const WEB3FORMS_ACCESS_KEY = '97f818eb-e4a2-42b7-ac4b-9b24d2d4588f'
const ENDPOINT = 'https://api.web3forms.com/submit'
// Boomline CRM: each request becomes a Lead card in our Sales pipeline. The
// extra answers (role, location, cranes, employees, software) go in the card's Notes.
type Challenge = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  remove: (id: string) => void
}
function WebsiteCheck({ onProof }: { onProof: (value: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const win = window as Window & { turnstile?: Challenge }
    let id: string | undefined
    const render = () => {
      if (!host.current || !win.turnstile || !import.meta.env.VITE_TURNSTILE_SITEKEY) return
      id = win.turnstile.render(host.current, {
        sitekey: import.meta.env.VITE_TURNSTILE_SITEKEY, action: 'lead', size: 'flexible',
        callback: onProof, 'expired-callback': () => onProof(''), 'error-callback': () => onProof(''),
      })
    }
    let script = document.querySelector<HTMLScriptElement>('#lead-check')
    if (win.turnstile) render()
    else {
      if (!script) {
        script = document.createElement('script')
        script.id = 'lead-check'
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
        script.onerror = () => script?.remove()
        document.head.append(script)
      }
      script.addEventListener('load', render)
    }
    return () => {
      script?.removeEventListener('load', render)
      if (id) win.turnstile?.remove(id)
      onProof('')
    }
  }, [onProof])
  return <div ref={host} />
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

type Status = 'idle' | 'submitting' | 'error'

export type SavedLead = { name: string; email: string }

export default function DemoRequestForm({ onSaved }: { onSaved: (lead: SavedLead) => void }) {
  const [form, setForm] = useState<FormState>(initial)
  const [status, setStatus] = useState<Status>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  // Honeypot: hidden from people, bots fill it in
  const [honeypot, setHoneypot] = useState('')
  const [proof, setProof] = useState('')
  const [attempt, setAttempt] = useState(0)

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((s) => ({ ...s, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    // Bot filled the hidden field: carry on as if saved, send nothing
    if (honeypot) {
      onSaved({ name: '', email: '' })
      return
    }
    setStatus('submitting')
    setErrorMsg('')

    const fullName = `${form.firstName} ${form.lastName}`.trim()

    const lead = {
      proof,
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
        'Source: boomline.co/demo',
      ].join('\n'),
      website: honeypot,
    }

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
      if (!proof) throw new Error('Website verification is required. Please retry or contact Boomline.')
      const saved = await fetch(import.meta.env.VITE_LEAD_RELAY_URL || '/api/boomline-lead', {
        redirect: 'error', credentials: 'omit',
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead),
      })
      if (!saved.ok || (await saved.json()).success !== true) throw new Error('Could not confirm your request. Please contact Boomline.')
      // Email is secondary. Never retry a saved CRM lead because email failed.
      void fetch(ENDPOINT, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload), keepalive: true,
      }).catch(() => {})
      onSaved({ name: fullName, email: form.email })
    } catch (err) {
      setAttempt((n) => n + 1)
      setStatus('error')
      setErrorMsg(err instanceof Error ? err.message : 'Failed to submit.')
    }
  }

  const busy = status === 'submitting'
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div aria-hidden="true" className="sr-only">
        <label>
          Leave this field empty
          <input type="text" name="hp_field_x" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
        </label>
      </div>
      <fieldset className="grid grid-cols-2 gap-x-3 gap-y-2.5" disabled={busy}>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/45">You</legend>
        <Field label="First name" value={form.firstName} onChange={(v) => update('firstName', v)} required autoComplete="given-name" />
        <Field label="Last name" value={form.lastName} onChange={(v) => update('lastName', v)} required autoComplete="family-name" />
        <Field wide label="Work email" type="email" value={form.email} onChange={(v) => update('email', v)} required autoComplete="email" />
        <Field label="Phone" type="tel" value={form.phone} onChange={(v) => update('phone', v)} required autoComplete="tel" />
        <Field label="Your role" value={form.role} onChange={(v) => update('role', v)} required autoComplete="organization-title" placeholder="e.g. Owner" />
      </fieldset>
      <fieldset className="grid grid-cols-2 gap-x-3 gap-y-2.5" disabled={busy}>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/45">Your operation</legend>
        <Field label="Company" value={form.company} onChange={(v) => update('company', v)} required autoComplete="organization" />
        <Field label="State / region" value={form.location} onChange={(v) => update('location', v)} required autoComplete="address-level1" />
        <Field label="Number of cranes" wholeNumber value={form.craneCount} onChange={(v) => update('craneCount', v)} required />
        <Field label="Number of employees" wholeNumber value={form.employeeCount} onChange={(v) => update('employeeCount', v)} required />
        <Field wide label="What do you use today to run your operation?" value={form.currentSoftware} onChange={(v) => update('currentSoftware', v)} required placeholder="e.g. Spreadsheets, whiteboard, other software" />
      </fieldset>

      <WebsiteCheck key={attempt} onProof={setProof} />
      {status === 'error' && (
        <div role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-sm text-rose-400">{errorMsg}</div>
      )}
      <Button rounded large type="submit" disabled={busy} className="booking-action w-full disabled:opacity-60">
        {busy ? (<><Loader2 size={14} className="animate-spin" /> Saving…</>) : (<>Continue to pick a time <ArrowRight size={14} /></>)}
      </Button>
    </form>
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
        className="w-full min-w-0 h-11 px-3 rounded-lg border border-white/10 bg-white/[0.03] text-base text-white placeholder:text-white/30 focus:outline-none focus:border-[var(--color-yellow)]/40 focus:bg-white/[0.05] transition-colors disabled:opacity-50"
      />
    </label>
  )
}

