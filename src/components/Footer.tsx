import { Button } from 'konsta/react'
import { Link } from 'react-router-dom'
import logo from '../assets/boomline-logo-sm.webp'
import { useDemo } from '../contexts/DemoContext'
import { solutionLinks } from '../solutionLinks'

export default function Footer() {
  const { open: openDemo } = useDemo()
  return (
    <footer className="relative border-t border-white/5 bg-[var(--color-bg)]">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
          <div className="md:col-span-6">
            <div className="flex items-center gap-3 mb-4">
              <img src={logo} alt="Boomline" width={48} height={48} loading="lazy" className="h-12 w-12 object-contain" />
              <span className="font-semibold text-white text-lg tracking-tight">
                Boomline
              </span>
            </div>
            <p className="text-sm text-white/50 leading-relaxed max-w-sm">
              Purpose-built crane rental software. Built by people who run
              cranes.
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-medium text-sm text-white/65 mb-4">
              Company
            </h4>
            <ul className="flex flex-col gap-2.5 text-sm text-white/60">
              <li><Link to="/about" className="hover:text-white">About</Link></li>
              <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
              <li>
                <button
                  type="button"
                  onClick={openDemo}
                  className="hover:text-white text-left"
                >
                  Contact
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-medium text-sm text-white/65 mb-4">
              Get started
            </h4>
            <Button type="button" inline rounded onClick={openDemo} className="booking-action">
                Book a demo
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </Button>
            <p className="mt-4 text-xs text-white/65">
              No commitment. Platform walkthrough.
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 lg:items-start justify-between pt-8 border-t border-white/5">
          <p className="shrink-0 text-xs text-white/30">
            &copy; {new Date().getFullYear()} Boomline. All rights reserved.
          </p>
          <div data-footer-legal className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs lg:justify-end">
            <a
              href="https://boomline.app/privacy"
              target="_blank"
              rel="noreferrer noopener"
              className="text-white/65 hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <Link
              to="/terms"
              className="text-white/65 hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </Link>
            {solutionLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-white/65 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <a
              href="https://boomline.app"
              target="_blank"
              rel="noreferrer noopener"
              className="text-white/65 hover:text-white transition-colors font-medium"
            >
              boomline.app
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
