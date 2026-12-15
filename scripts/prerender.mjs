// Post-build: render every route to static HTML so crawlers that don't run
// JavaScript (Bing, ChatGPT, Perplexity, social previews) get real content
// and per-page <head> tags. Also writes the sitemap and the 404 fallback.
//
// Output uses flat files (dist/features.html, not dist/features/index.html)
// so GitHub Pages serves /features directly instead of 301-ing to /features/.

import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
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

// The page's own chunk plus the shared chunks it imports, so the browser
// fetches them alongside the main bundle instead of after it.
function preloadsFor(source) {
  const files = new Set()
  const walk = (key) => {
    const entry = manifest[key]
    if (!entry || entry.isEntry || files.has(entry.file)) return
    files.add(entry.file)
    for (const imp of entry.imports ?? []) walk(imp)
  }
  walk(source)
  if (!files.size) throw new Error(`No chunk in the Vite manifest for ${source}`)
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

function fill(head, html) {
  if (!template.includes('<!--app-head-->') || !template.includes('<!--app-html-->')) {
    throw new Error('index.html is missing <!--app-head--> or <!--app-html--> placeholders')
  }
  return template.replace('<!--app-head-->', head).replace('<!--app-html-->', html)
}

for (const page of pages) {
  const html = await render(page.path)
  if (!html.trim()) throw new Error(`Empty render for ${page.path}`)
  const head = headTags({
    title: page.title,
    description: page.description,
    canonical: canonicalUrl(page.path),
    robots: 'index, follow, max-image-preview:large',
    extra: [
      ...preloadsFor(page.source),
      ...[page.jsonLd ?? []]
        .flat()
        .map(
          (block) =>
            `<script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`,
        ),
    ],
  })
  const file = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`
  writeFileSync(path.join(dist, file), fill(head, html))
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

// Sitemap, with <lastmod> from each page's last commit.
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
    <lastmod>${lastmod(p.source)}</lastmod>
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
// (screenshots, unconfirmed product claims, approvals) with "[PLACEHOLDER ...]".
// CI builds are what get deployed, so in CI (GitHub Actions sets CI=true) a
// marker left in any generated page or in the sitemap fails the build and
// nothing is published. Local builds only warn, so the draft can be previewed.
// Replacing every placeholder with final content is what lets the build pass;
// do not weaken this check to get a deploy through.
const generated = [
  ...pages.map((p) => (p.path === '/' ? 'index.html' : `${p.path.slice(1)}.html`)),
  '404.html',
  'sitemap.xml',
]
const withPlaceholders = generated
  .map((file) => {
    const text = readFileSync(path.join(dist, file), 'utf8')
    if (!text.includes('[PLACEHOLDER')) return null
    const markers = [...new Set(text.match(/\[PLACEHOLDER[^\]<]*\]?/g))].map((m) =>
      m.length > 90 ? `${m.slice(0, 90)}…` : m,
    )
    return { file, markers }
  })
  .filter(Boolean)

if (withPlaceholders.length) {
  const inCi = Boolean(process.env.CI)
  const report = withPlaceholders
    .map(
      ({ file, markers }) =>
        `  dist/${file} (${markers.length}):\n${markers.map((m) => `    - ${m}`).join('\n')}`,
    )
    .join('\n')
  console[inCi ? 'error' : 'warn'](
    `\n${inCi ? 'ERROR' : 'WARNING'}: unfilled [PLACEHOLDER ...] markers in the generated site:\n${report}\n` +
      (inCi
        ? 'Refusing to build for deploy. Replace every placeholder with final content, then build again.\n'
        : 'This build must not be published. When CI is set this is an error and the build fails.\n'),
  )
  if (inCi) process.exitCode = 1
}

rmSync(ssrDir, { recursive: true, force: true })
rmSync(path.join(dist, '.vite'), { recursive: true, force: true })
