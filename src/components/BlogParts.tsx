import { Link } from 'react-router-dom'
import DemoButton from './DemoButton'
import { servicePages } from '../solutionLinks'

// Pieces shared by the blog index, blog posts and the /demo page.

export function Breadcrumbs({ trail }: { trail: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="blog-noprint mb-6 text-sm text-white/50">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {trail.map((item, i) => (
          <li key={item.label} className="flex items-center gap-x-2">
            {i > 0 && <span aria-hidden="true">›</span>}
            {item.to ? (
              <Link to={item.to} className="hover:text-white">{item.label}</Link>
            ) : (
              <span aria-current="page" className="text-white/75">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Plain list of links to the six service pages. */
export function ServiceLinks({ heading }: { heading: string }) {
  return (
    <div>
      <h2 className="text-2xl font-semibold tracking-tight text-white">{heading}</h2>
      <ul className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
        {servicePages.map((page) => (
          <li key={page.to}>
            <Link to={page.to} className="text-white/75 underline underline-offset-4 hover:text-[var(--color-yellow)]">
              {page.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Soft "Book a demo" band. Uses the same booking trigger as the nav button. */
export function DemoCta() {
  return (
    <section className="blog-noprint relative border-t border-white/5 py-20 sm:py-24">
      <div className="max-w-3xl mx-auto px-6 sm:px-8 text-center">
        <p className="text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-white text-balance">
          See how Boomline runs dispatch, inspections, certifications and billing in one system.
        </p>
        <div className="mt-8 flex justify-center">
          <DemoButton />
        </div>
      </div>
    </section>
  )
}
