import { Link } from 'react-router-dom'

// Pieces shared by the blog index and blog posts.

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
