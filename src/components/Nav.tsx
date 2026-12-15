import { Glass } from 'konsta/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/boomline-logo-sm.webp'
import { useDemo } from '../contexts/DemoContext'
import DemoButton from './DemoButton'
import { isPlainClick } from '../isPlainClick'

const links = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/about', label: 'About' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const { open: openDemo } = useDemo()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  const desktopLink = (link: { to: string; label: string }) => (
    <NavLink
      key={link.to + link.label}
      to={link.to}
      end={link.to === '/'}
      className={({ isActive }) =>
        [
          'inline-flex min-h-10 items-center px-4 py-1.5 text-sm rounded-full transition-colors',
          isActive && !link.to.includes('#')
            ? 'bg-white/10 text-white'
            : 'text-white/60 hover:text-white',
        ].join(' ')
      }
    >
      {link.label}
    </NavLink>
  )

  const mobileLink = (link: { to: string; label: string }) => (
    <Link
      key={'m-' + link.to + link.label}
      onClick={() => setOpen(false)}
      to={link.to}
      className="px-3 py-3 text-base text-white/80 hover:text-white rounded-lg"
    >
      {link.label}
    </Link>
  )

  return (
    <header className="fixed inset-x-0 top-2 z-50 mx-auto max-w-6xl px-3 sm:top-3 sm:px-6 pointer-events-none">
      <Glass highlight={false} className="site-glass pointer-events-auto flex items-center justify-between rounded-full border border-white/15 py-1.5 pl-4 pr-2">
        <Link to="/" className="flex items-center gap-2 group">
          <img src={logo} alt="Boomline" width={36} height={36} className="h-9 w-9 object-contain" />
          <span className="font-semibold tracking-tight text-white text-[15px]">
            Boomline
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map(desktopLink)}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <DemoButton />
        </div>

        <button
          aria-label="Toggle menu"
          aria-expanded={open}
          aria-controls={open ? "mobile-navigation" : undefined}
          className="md:hidden -mr-1 w-11 h-11 flex items-center justify-center rounded-lg text-white/80 hover:text-white hover:bg-white/5 active:bg-white/10 transition-colors"
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? (
              <path d="M6 6l12 12M6 18L18 6" strokeLinecap="round" />
            ) : (
              <>
                <path d="M3 7h18" strokeLinecap="round" />
                <path d="M3 17h18" strokeLinecap="round" />
              </>
            )}
          </svg>
        </button>
      </Glass>

      {open && (
        <div id="mobile-navigation" className="pointer-events-auto md:hidden max-h-[calc(100dvh-4.5rem)] overflow-y-auto mt-2 max-w-6xl mx-auto rounded-3xl border border-white/15 bg-[var(--color-bg-2)] backdrop-blur-xl p-3 flex flex-col gap-1">
          {links.map(mobileLink)}
          <div className="h-px bg-white/10 my-2" />
          {/* A real link to /demo for crawlers and no-JS; with JS it opens the modal in place. */}
          <a
            href="/demo"
            onClick={(e) => {
              if (isPlainClick(e)) {
                e.preventDefault()
                setOpen(false)
                openDemo()
              }
            }}
            className="px-3 py-3 text-sm font-medium bg-white text-black rounded-lg text-center"
          >
            Book a demo
          </a>
        </div>
      )}
    </header>
  )
}
