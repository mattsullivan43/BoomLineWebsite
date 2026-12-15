import { Button, Glass } from 'konsta/react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import logo from '../assets/boomline-logo-sm.webp'
import { useDemo } from '../contexts/DemoContext'
import { solutionLinks } from '../solutionLinks'

const links = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/about', label: 'About' },
]
// The Solutions menu sits between Features and About.
const linksBeforeSolutions = links.slice(0, 2)
const linksAfterSolutions = links.slice(2)

function Chevron({ open }: { open: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true" className={open ? 'rotate-180 transition-transform' : 'transition-transform'}>
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [solutionsOpen, setSolutionsOpen] = useState(false)
  const [mobileSolutionsOpen, setMobileSolutionsOpen] = useState(false)
  const solutionsRef = useRef<HTMLDivElement>(null)
  const location = useLocation()
  const { open: openDemo } = useDemo()
  const onSolutionPage = solutionLinks.some((link) => link.to === location.pathname)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  // Close the desktop Solutions menu on an outside tap/click or Escape.
  useEffect(() => {
    if (!solutionsOpen) return
    const onPointerDown = (e: PointerEvent) => {
      if (!solutionsRef.current?.contains(e.target as Node)) setSolutionsOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSolutionsOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [solutionsOpen])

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
          {linksBeforeSolutions.map(desktopLink)}
          {/* The menu links stay in the HTML while it is closed, so crawlers can follow them. */}
          <div
            ref={solutionsRef}
            className="relative"
            onPointerEnter={(e) => e.pointerType === 'mouse' && setSolutionsOpen(true)}
            onPointerLeave={(e) => e.pointerType === 'mouse' && setSolutionsOpen(false)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setSolutionsOpen(false)
            }}
          >
            <button
              type="button"
              aria-expanded={solutionsOpen}
              aria-controls="solutions-menu"
              onClick={() => setSolutionsOpen((o) => !o)}
              className={[
                'inline-flex min-h-10 cursor-pointer items-center gap-1.5 px-4 py-1.5 text-sm rounded-full transition-colors',
                onSolutionPage ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white',
              ].join(' ')}
            >
              Solutions
              <Chevron open={solutionsOpen} />
            </button>
            <div id="solutions-menu" className={solutionsOpen ? 'absolute left-0 top-full w-64 pt-3' : 'hidden'}>
              <div className="flex flex-col rounded-2xl border border-white/15 bg-[var(--color-bg-2)] p-2">
                {solutionLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setSolutionsOpen(false)}
                    className={({ isActive }) =>
                      [
                        'rounded-lg px-3 py-2.5 text-sm transition-colors',
                        isActive ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/5 hover:text-white',
                      ].join(' ')
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>
            </div>
          </div>
          {linksAfterSolutions.map(desktopLink)}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button type="button" inline rounded onClick={openDemo} className="booking-action">
                Book a demo
          </Button>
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
          {linksBeforeSolutions.map(mobileLink)}
          <button
            type="button"
            aria-expanded={mobileSolutionsOpen}
            aria-controls="mobile-solutions"
            onClick={() => setMobileSolutionsOpen((o) => !o)}
            className="flex cursor-pointer items-center justify-between px-3 py-3 text-left text-base text-white/80 hover:text-white rounded-lg"
          >
            Solutions
            <Chevron open={mobileSolutionsOpen} />
          </button>
          <div id="mobile-solutions" className={mobileSolutionsOpen ? 'ml-3 flex flex-col border-l border-white/15 pl-2' : 'hidden'}>
            {solutionLinks.map((link) => (
              <Link
                key={'m-' + link.to}
                onClick={() => setOpen(false)}
                to={link.to}
                className="px-3 py-2.5 text-base text-white/70 hover:text-white rounded-lg"
              >
                {link.label}
              </Link>
            ))}
          </div>
          {linksAfterSolutions.map(mobileLink)}
          <div className="h-px bg-white/10 my-2" />
          <button
            type="button"
            onClick={() => {
              setOpen(false)
              openDemo()
            }}
            className="px-3 py-3 text-sm font-medium bg-white text-black rounded-lg text-center"
          >
            Book a demo
          </button>
        </div>
      )}
    </header>
  )
}
