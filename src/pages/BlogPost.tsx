import type { MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { posts } from 'virtual:blog-index'
import type { BlogPostBody, BlogPostMeta } from '../blogTypes'
import { Breadcrumbs, DemoCta, ServiceLinks } from '../components/BlogParts'
import { useDemo } from '../contexts/DemoContext'
import { isPlainClick } from '../isPlainClick'

// Template for /blog/<slug>. The body is HTML rendered from Markdown at build
// time (scripts/blog), so it is in the prerendered page as-is.
export default function BlogPost({ post, body }: { post: BlogPostMeta; body: BlogPostBody }) {
  const navigate = useNavigate()
  const { open: openDemo } = useDemo()
  const related = posts.filter((p) => p.slug !== post.slug).slice(0, 3)

  // The body is static HTML, so its buttons and links are handled here.
  function onBodyClick(e: MouseEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement

    const copy = target.closest<HTMLButtonElement>('[data-copy]')
    if (copy) {
      const pre = copy.closest('.blog-template')?.querySelector('pre')
      if (!pre) return
      const copied = () => {
        copy.textContent = 'Copied'
        window.setTimeout(() => (copy.textContent = 'Copy'), 2000)
      }
      // Without clipboard access, select the template so it can be copied by hand.
      const select = () => {
        const range = document.createRange()
        range.selectNodeContents(pre)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
        if (document.execCommand('copy')) copied()
      }
      if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent ?? '').then(copied, select)
      else select()
      return
    }

    // Links to this site: "book a demo" opens the booking modal in place,
    // other pages load without a full page reload. The href stays a real URL.
    const link = target.closest('a')
    const href = link?.getAttribute('href')
    if (!href || !href.startsWith('/') || !isPlainClick(e)) return
    e.preventDefault()
    if (href === '/demo') openDemo()
    else navigate(href)
  }

  return (
    <>
      <article className="blog-post relative pt-36 sm:pt-44 pb-16 sm:pb-20">
        <div className="max-w-3xl mx-auto px-6 sm:px-8">
          <Breadcrumbs
            trail={[{ label: 'Home', to: '/' }, { label: 'Blog', to: '/blog' }, { label: post.h1 }]}
          />
          <h1 className="text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-white text-balance">
            {post.h1}
          </h1>
          <p className="mt-5 text-sm text-white/55">
            Published <time dateTime={post.datePublished}>{post.datePublishedText}</time>
            {post.dateModified !== post.datePublished && (
              <>
                {' · '}Updated <time dateTime={post.dateModified}>{post.dateModifiedText}</time>
              </>
            )}
            {' · '}
            {post.readMinutes} min read
          </p>

          {post.hero && (
            <img
              src={post.hero.src}
              alt={post.hero.alt}
              width={post.hero.width}
              height={post.hero.height}
              className="mt-8 h-auto w-full rounded-2xl"
            />
          )}

          {body.toc.length > 1 && (
            <details open className="blog-toc blog-noprint mt-8 rounded-2xl border border-white/10 bg-[var(--color-bg-2)] px-5 py-4">
              <summary className="cursor-pointer text-sm font-semibold text-white/80">On this page</summary>
              <ol className="mt-3 flex flex-col gap-1.5 text-sm">
                {body.toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="text-white/65 hover:text-white">{h.text}</a>
                  </li>
                ))}
              </ol>
            </details>
          )}

          <div className="blog-prose mt-10" onClick={onBodyClick} dangerouslySetInnerHTML={{ __html: body.html }} />
        </div>
      </article>

      <DemoCta />

      <section className="blog-noprint relative border-t border-white/5 py-16 sm:py-20">
        <div className="max-w-3xl mx-auto px-6 sm:px-8">
          {related.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-semibold tracking-tight text-white">Related</h2>
              <ul className="mt-4 flex flex-col gap-2">
                {related.map((p) => (
                  <li key={p.slug}>
                    <Link to={p.path} className="text-white/75 underline underline-offset-4 hover:text-[var(--color-yellow)]">
                      {p.h1}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ServiceLinks heading="Boomline crane software" />
        </div>
      </section>
    </>
  )
}
