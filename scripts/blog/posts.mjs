// Loads blog posts from content/blog/*.md at build time.
//
// Gating: only posts with `status: published` in their front matter are
// returned. Drafts are skipped here, before anything is rendered, so they
// never reach the route table, the JS bundles, the prerendered HTML or the
// sitemap.

import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { htmlToText, renderBlocks } from './markdown.mjs'

export const SITE_URL = 'https://boomline.co'
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`
const WORDS_PER_MINUTE = 200
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function parseFrontMatter(raw, file) {
  const m = raw.replace(/\r\n?/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) throw new Error(`${file}: missing front matter (--- block at the top)`)
  const data = {}
  for (const line of m[1].split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (!kv) throw new Error(`${file}: cannot read front matter line "${line}"`)
    let value = kv[2].trim()
    const quoted = value.match(/^"((?:[^"\\]|\\.)*)"$/) ?? value.match(/^'([^']*)'$/)
    if (quoted) value = quoted[1].replace(/\\"/g, '"')
    else if (value.startsWith('[') && value.endsWith(']'))
      value = value
        .slice(1, -1)
        .split(',')
        .map((v) => v.trim().replace(/^["']|["']$/g, ''))
        .filter(Boolean)
    data[kv[1]] = value
  }
  return { data, body: m[2] }
}

const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))
const hasMarker = (v) => typeof v === 'string' && v.includes('[CHECK')

function formatDate(iso) {
  if (!isDate(iso)) return iso
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}

// Draft links use https://boomline.co/ as the stand-in for "book a demo".
// Point those at the real /demo page, and make other links to this site
// root-relative like the rest of the site's internal links.
function rewriteSiteLink(href, text) {
  if (href === `${SITE_URL}/` && /demo/i.test(text)) return '/demo'
  if (href === SITE_URL) return '/'
  if (href.startsWith(`${SITE_URL}/`)) return href.slice(SITE_URL.length)
  return href
}

// Service pages are linked from one place only: the legal row at the bottom of
// the footer. The list of paths is read from src/solutionLinks.ts (the same
// list the footer renders) so the two cannot drift apart.
function loadServicePaths(root) {
  const source = readFileSync(path.join(root, 'src', 'solutionLinks.ts'), 'utf8')
  const paths = [...source.matchAll(/\bto:\s*['"](\/[^'"]+)['"]/g)].map((m) => m[1].toLowerCase())
  if (!paths.length) throw new Error('src/solutionLinks.ts: no service page paths found (expected `to: \'/...\'` entries)')
  return new Set(paths)
}

/** The service path an href points at from a post page, or null. */
function servicePathOf(href, postUrl, servicePaths) {
  let target
  try {
    target = new URL(href, postUrl)
  } catch {
    return null
  }
  if (!/^https?:$/.test(target.protocol)) return null
  if (target.hostname.toLowerCase().replace(/^www\./, '') !== new URL(SITE_URL).hostname) return null
  let pathname = target.pathname
  try {
    pathname = decodeURIComponent(pathname)
  } catch {
    // keep the raw path
  }
  pathname = pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '').toLowerCase()
  return servicePaths.has(pathname) ? pathname : null
}

function buildPost(file, dir, servicePaths) {
  const { data, body } = parseFrontMatter(readFileSync(path.join(dir, file), 'utf8'), file)
  const status = data.status
  if (status !== 'published' && status !== 'draft') {
    throw new Error(`${file}: front matter "status" must be "published" or "draft" (got "${status}")`)
  }
  if (status !== 'published') return null

  const fail = (msg) => {
    throw new Error(`content/blog/${file}: ${msg}`)
  }
  for (const key of ['title', 'slug', 'url', 'title_tag', 'meta_description', 'date_published']) {
    if (!data[key] || typeof data[key] !== 'string') fail(`front matter "${key}" is required for a published post`)
  }
  const slug = data.slug
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) fail(`slug "${slug}" must be lowercase letters, numbers and dashes`)
  if (file !== `${slug}.md`) fail(`file name must match the slug (${slug}.md)`)
  const url = `${SITE_URL}/blog/${slug}`
  if (data.url !== url) fail(`front matter "url" must be ${url}`)

  // Values still carrying a [CHECK ...] marker are left for the publish guard
  // in scripts/prerender.mjs to report; anything else must be a real date.
  const datePublished = data.date_published
  const dateModified = data.date_modified || datePublished
  for (const [key, v] of [['date_published', datePublished], ['date_modified', dateModified]]) {
    if (!isDate(v) && !hasMarker(v)) fail(`front matter "${key}" must be a date like 2026-01-31 (got "${v}")`)
  }

  let hero = null
  if (typeof data.hero_image === 'string' && /^(https?:\/\/|\/)/.test(data.hero_image)) {
    const width = Number(data.hero_image_width)
    const height = Number(data.hero_image_height)
    if (!data.hero_image_alt) fail('"hero_image_alt" is required when "hero_image" is set')
    if (!width || !height) fail('"hero_image_width" and "hero_image_height" are required when "hero_image" is set')
    hero = {
      src: data.hero_image,
      absolute: data.hero_image.startsWith('/') ? `${SITE_URL}${data.hero_image}` : data.hero_image,
      alt: data.hero_image_alt,
      width,
      height,
    }
  }

  // Safeguard: a link in the post body to a service page is rendered as its
  // text only, with a build warning, so publishing a post can never add a
  // service-page link outside the footer.
  const rewriteLink = (href, text) => {
    if (servicePathOf(href, url, servicePaths)) {
      console.warn(
        `WARNING: content/blog/${file}: link to service page removed, text kept: [${text}](${href}). ` +
          'Service pages are linked only from the footer legal row.',
      )
      return null
    }
    return rewriteSiteLink(href, text)
  }
  const blocks = renderBlocks(body, { rewriteLink })
  const h1s = blocks.filter((b) => b.type === 'heading' && b.level === 1)
  if (h1s.length !== 1 || blocks[0] !== h1s[0]) fail('the body must start with exactly one "# " heading (the page H1)')
  const h1 = h1s[0].text
  const content = blocks.slice(1)

  // The visible "Frequently asked questions" section also feeds FAQPage
  // JSON-LD, so the marked-up text is the text on the page.
  const faqs = []
  const faqStart = content.findIndex(
    (b) => b.type === 'heading' && b.level === 2 && /^(frequently asked questions|faqs?)$/i.test(b.text),
  )
  if (faqStart !== -1) {
    for (let i = faqStart + 1; i < content.length; i++) {
      const b = content[i]
      if (b.type === 'heading' && b.level <= 2) break
      if (b.type === 'heading' && b.level === 3) faqs.push({ q: b.text, a: [] })
      else if (faqs.length && b.type !== 'hr') faqs[faqs.length - 1].a.push(htmlToText(b.html))
    }
  }

  const html = content.map((b) => b.html).join('\n')
  const words = htmlToText(html).split(/\s+/).filter(Boolean).length
  const keywords = [data.primary_keyword, ...(Array.isArray(data.secondary_keywords) ? data.secondary_keywords : [])]
    .filter(Boolean)
    .join(', ')

  const meta = {
    slug,
    path: `/blog/${slug}`,
    url,
    h1,
    titleTag: data.title_tag,
    description: data.meta_description,
    datePublished,
    dateModified,
    datePublishedText: formatDate(datePublished),
    dateModifiedText: formatDate(dateModified),
    readMinutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
    hero: hero && { src: hero.src, alt: hero.alt, width: hero.width, height: hero.height },
    image: hero ? hero.absolute : null,
    contentFile: `content/blog/${file}`,
  }

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: h1, item: url },
    ],
  }
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      headline: h1.length > 110 ? `${h1.slice(0, 109).trimEnd()}…` : h1,
      description: data.meta_description,
      image: [hero ? hero.absolute : DEFAULT_IMAGE],
      author: { '@type': 'Organization', name: 'Boomline', url: SITE_URL },
      publisher: {
        '@type': 'Organization',
        name: 'Boomline',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/boomline-logo.png` },
      },
      datePublished,
      dateModified,
      articleSection: 'Crane operations',
      ...(keywords && { keywords }),
    },
    ...(faqs.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a.join(' ') },
            })),
          },
        ]
      : []),
    breadcrumb,
  ]

  return {
    meta,
    body: {
      html,
      toc: content.filter((b) => b.type === 'heading' && b.level === 2).map((b) => ({ id: b.id, text: b.text })),
    },
    jsonLd,
  }
}

/** Published posts, newest first. `files` lists every .md file (for watch mode). */
export function loadPosts(root) {
  const dir = path.join(root, 'content', 'blog')
  let files = []
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.md')).sort()
  } catch {
    // no content/blog directory: an empty blog
  }
  const servicePaths = loadServicePaths(root)
  const posts = files.map((f) => buildPost(f, dir, servicePaths)).filter(Boolean)
  posts.sort(
    (a, b) => b.meta.datePublished.localeCompare(a.meta.datePublished) || a.meta.slug.localeCompare(b.meta.slug),
  )
  return { posts, files: files.map((f) => path.join(dir, f)) }
}
