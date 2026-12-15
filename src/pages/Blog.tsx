import { Link } from 'react-router-dom'
import { posts } from 'virtual:blog-index'
import { Breadcrumbs } from '../components/BlogParts'

// /blog index: a plain list of published posts (newest first). With none
// published it shows the heading and one sentence saying so.
export default function Blog() {
  return (
    <section className="relative pt-36 sm:pt-44 pb-16 sm:pb-20">
      <div className="max-w-3xl mx-auto px-6 sm:px-8">
        <Breadcrumbs trail={[{ label: 'Home', to: '/' }, { label: 'Blog' }]} />
        <h1 className="text-5xl sm:text-6xl font-bold tracking-[-0.04em] leading-[1.05] text-white text-balance">
          Crane operations blog
        </h1>
        <p className="mt-6 text-lg text-white/70 leading-relaxed">
          Practical guides for crane rental companies on inspections, operator certification, dispatch, field
          tickets and maintenance.
        </p>

        {posts.length > 0 ? (
          <ul className="mt-12 divide-y divide-white/15 border-y border-white/15">
            {posts.map((post) => (
              <li key={post.slug} className="py-7">
                <article>
                  {post.hero && (
                    <img
                      src={post.hero.src}
                      alt={post.hero.alt}
                      width={post.hero.width}
                      height={post.hero.height}
                      loading="lazy"
                      className="mb-5 h-auto w-full rounded-2xl"
                    />
                  )}
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-white">
                    <Link to={post.path} className="hover:text-[var(--color-yellow)]">{post.h1}</Link>
                  </h2>
                  <p className="mt-3 text-white/60 leading-relaxed">{post.description}</p>
                  <p className="mt-3 text-sm text-white/50">
                    <time dateTime={post.datePublished}>{post.datePublishedText}</time>
                    {' · '}
                    {post.readMinutes} min read
                  </p>
                </article>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-12 text-white/60 leading-relaxed">No posts have been published yet.</p>
        )}
      </div>
    </section>
  )
}
