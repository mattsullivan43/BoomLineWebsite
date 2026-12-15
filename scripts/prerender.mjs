// Post-build: render every route to static HTML so crawlers that don't run
// JavaScript (Bing, ChatGPT, Perplexity, social previews) get real content
// and per-page <head> tags. Also writes the sitemap and the 404 fallback.
//
// Output uses flat files (dist/features.html, not dist/features/index.html)
// so GitHub Pages serves /features directly instead of 301-ing to /features/.
// Blog posts follow the same rule one level down: dist/blog.html for /blog and
// dist/blog/<slug>.html for /blog/<slug>.

import { execSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')

const { render, pages, notFoundMeta, canonicalUrl, SITE_URL } = await import(
  path.join(ssrDir, 'entry-server.js')
)

const template = readFileSync(path.join(dist, 'index.html'), 'utf8')
const manifestPath = path.join(dist, '.vite', 'manifest.json')
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))

// Virtual modules (blog post bodies) are keyed by their sanitized id.
function manifestKey(source) {
  if (manifest[source]) return source
  return Object.keys(manifest).find((k) => manifest[k].src === source || manifest[k].name === source.replace(/[^\w-]+/g, '_'))
}

// The page's own chunk plus the shared chunks it imports, so the browser
// fetches them alongside the main bundle instead of after it.
function preloadsFor(...sources) {
  const files = new Set()
  const walk = (key) => {
    const entry = manifest[key]
    if (!entry || entry.isEntry || files.has(entry.file)) return
    files.add(entry.file)
    for (const imp of entry.imports ?? []) walk(imp)
  }
  for (const source of sources) {
    const key = manifestKey(source)
    if (!key) throw new Error(`No chunk in the Vite manifest for ${source}`)
    walk(key)
  }
  return [...files].map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`)
}

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function headTags({ title, description, canonical, robots, extra = [] }) {
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    canonical && `<link rel="canonical" href="${canonical}" />`,
    canonical && `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    ...extra,
  ]
    .filter(Boolean)
    .join('\n    ')
}

// Tags that index.html carries for every page; pages that set `ogType` or
// `image` (blog posts) get their own values swapped in.
const OG_TYPE = '<meta property="og:type" content="website" />'
const SITE_IMAGE = `${SITE_URL}/og-image.png`
const IMAGE_SIZE = /\s*<meta property="og:image:(width|height|alt)"[^>]*>/g

function fill(head, html, page = {}) {
  if (!template.includes('<!--app-head-->') || !template.includes('<!--app-html-->')) {
    throw new Error('index.html is missing <!--app-head--> or <!--app-html--> placeholders')
  }
  let out = template
  if (page.ogType) {
    if (!out.includes(OG_TYPE)) throw new Error('index.html is missing the og:type tag')
    out = out.replace(OG_TYPE, `<meta property="og:type" content="${page.ogType}" />`)
  }
  if (page.image) {
    if (!out.includes(SITE_IMAGE)) throw new Error('index.html is missing the og:image tag')
    // The size / alt tags describe the site image, not this page's.
    out = out.replaceAll(`content="${SITE_IMAGE}"`, `content="${esc(page.image)}"`).replace(IMAGE_SIZE, '')
  }
  return out.replace('<!--app-head-->', () => head).replace('<!--app-html-->', () => html)
}

const fileFor = (pagePath) => (pagePath === '/' ? 'index.html' : `${pagePath.slice(1)}.html`)

for (const page of pages) {
  const html = await render(page.path)
  if (!html.trim()) throw new Error(`Empty render for ${page.path}`)
  const head = headTags({
    title: page.title,
    description: page.description,
    canonical: canonicalUrl(page.path),
    robots: 'index, follow, max-image-preview:large',
    extra: [
      ...preloadsFor(page.source, ...(page.chunks ?? [])),
      ...(page.article
        ? [
            `<meta property="article:published_time" content="${esc(page.article.published)}" />`,
            `<meta property="article:modified_time" content="${esc(page.article.modified)}" />`,
          ]
        : []),
      ...[page.jsonLd ?? []]
        .flat()
        .map(
          (block) =>
            `<script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`,
        ),
    ],
  })
  const file = fileFor(page.path)
  mkdirSync(path.dirname(path.join(dist, file)), { recursive: true })
  writeFileSync(path.join(dist, file), fill(head, html, page))
  console.log(`prerendered ${page.path} → dist/${file}`)
}

// 404 fallback: GitHub Pages serves this (with a 404 status) for any unknown
// path. Old trailing-slash URLs (/features/) get sent to the canonical form;
// anything else renders the app's NotFound page client-side.
const redirect = `<script>
      (function () {
        var p = location.pathname;
        if (p.length > 1 && p.slice(-1) === '/') {
          location.replace(p.replace(/\\/+$/, '') + location.search + location.hash);
        }
      })();
    </script>`
const notFoundHead = headTags({ ...notFoundMeta, robots: 'noindex' }) + '\n    ' + redirect
writeFileSync(path.join(dist, '404.html'), fill(notFoundHead, ''))
console.log('wrote dist/404.html')

// Sitemap, with <lastmod> from each page's last commit. Blog pages carry
// their own date (a post's date_modified), so the entries come from the posts.
function lastmod(source) {
  try {
    const d = execSync(`git log -1 --format=%cs -- "${source}"`, { cwd: root }).toString().trim()
    if (d) return d
  } catch {
    // not a git checkout — fall through
  }
  return new Date().toISOString().slice(0, 10)
}

const urls = pages
  .map(
    (p) => `  <url>
    <loc>${canonicalUrl(p.path)}</loc>
    <lastmod>${p.lastmod ?? lastmod(p.source)}</lastmod>
  </url>`,
  )
  .join('\n')
writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`,
)
console.log(`wrote dist/sitemap.xml (${pages.length} URLs, ${SITE_URL})`)

// Publish guard. Draft copy marks anything the owner still has to supply
// (screenshots, unconfirmed product claims, approvals) with "[PLACEHOLDER ...]",
// and blog drafts mark open questions with "[CHECK ...]".
// CI builds are what get deployed, so in CI (GitHub Actions sets CI=true) a
// marker left in any generated page or in the sitemap fails the build and
// nothing is published. Local builds only warn, so the draft can be previewed.
// Replacing every marker with final content is what lets the build pass;
// do not weaken this check to get a deploy through.
//
// Blog posts are scanned twice: the prerendered page (body, <head> tags and
// JSON-LD) and the post's own Markdown file, front matter included. Draft
// posts are not built at all, so their markers do not trip this.
const MARKERS = ['[PLACEHOLDER', '[CHECK']
const scanned = [
  ...pages.map((p) => ({ label: `dist/${fileFor(p.path)}  (page ${p.path})`, file: path.join(dist, fileFor(p.path)) })),
  { label: 'dist/404.html', file: path.join(dist, '404.html') },
  { label: 'dist/sitemap.xml', file: path.join(dist, 'sitemap.xml') },
  ...pages
    .filter((p) => p.contentFile)
    .map((p) => ({ label: `${p.contentFile}  (published post ${p.path})`, file: path.join(root, p.contentFile) })),
]
const unfilled = scanned
  .map(({ label, file }) => {
    const text = readFileSync(file, 'utf8')
    const markers = MARKERS.flatMap((marker) => {
      if (!text.includes(marker)) return []
      const pattern = new RegExp(`${marker.replace('[', '\\[')}[^\\]<]*\\]?`, 'g')
      return [...new Set(text.match(pattern))].map((m) => (m.length > 90 ? `${m.slice(0, 90)}…` : m))
    })
    return markers.length ? { label, markers } : null
  })
  .filter(Boolean)

if (unfilled.length) {
  const inCi = Boolean(process.env.CI)
  const report = unfilled
    .map(({ label, markers }) => `  ${label} (${markers.length}):\n${markers.map((m) => `    - ${m}`).join('\n')}`)
    .join('\n')
  console[inCi ? 'error' : 'warn'](
    `\n${inCi ? 'ERROR' : 'WARNING'}: unfilled [PLACEHOLDER ...] / [CHECK ...] markers in the generated site:\n${report}\n` +
      (inCi
        ? 'Refusing to build for deploy. Replace every marker with final content (or set the post back to status: draft), then build again.\n'
        : 'This build must not be published. When CI is set this is an error and the build fails.\n'),
  )
  if (inCi) process.exitCode = 1
}

rmSync(ssrDir, { recursive: true, force: true })
rmSync(path.join(dist, '.vite'), { recursive: true, force: true })
