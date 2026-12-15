// Checks the built site: links to the service pages may appear only in the
// footer's legal row ([data-footer-legal]). Run after a build:
//
//   node scripts/check-service-links.mjs [dist]
//
// Walks every .html file under dist, tracks the open elements, and reports any
// <a href> (or <area href>) that resolves to a service path while not inside
// [data-footer-legal]. <link rel=canonical>, JSON-LD and the sitemap are not
// links on the page and are ignored. Exits 1 if anything is found.

import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.resolve(process.argv[2] ?? path.join(root, 'dist'))
const SITE = 'https://boomline.co'

const servicePaths = new Set(
  [...readFileSync(path.join(root, 'src', 'solutionLinks.ts'), 'utf8').matchAll(/\bto:\s*['"](\/[^'"]+)['"]/g)].map(
    (m) => m[1].toLowerCase(),
  ),
)
if (!servicePaths.size) throw new Error('src/solutionLinks.ts: no service page paths found')

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name)
    return e.isDirectory() ? htmlFiles(full) : e.name.endsWith('.html') ? [full] : []
  })
}

function servicePathOf(href, pageUrl) {
  let target
  try {
    target = new URL(href, pageUrl)
  } catch {
    return null
  }
  if (!/^https?:$/.test(target.protocol)) return null
  if (target.hostname.toLowerCase().replace(/^www\./, '') !== 'boomline.co') return null
  let p = target.pathname
  try {
    p = decodeURIComponent(p)
  } catch {
    // keep the raw path
  }
  p = p.replace(/\/{2,}/g, '/').replace(/\/+$/, '').replace(/\.html$/i, '').toLowerCase()
  return servicePaths.has(p) ? p : null
}

const TAG = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>|<(\/?)([a-zA-Z][\w:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g
const ATTR = /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g

let inside = 0
let outside = 0
const problems = []
const files = htmlFiles(dist).sort()

for (const file of files) {
  const rel = path.relative(dist, file)
  const pagePath = `/${rel.replace(/\.html$/, '').replace(/(^|\/)index$/, '')}`
  const html = readFileSync(file, 'utf8')
  const stack = [] // one entry per open element: is it (or an ancestor) the legal row?
  for (const m of html.matchAll(TAG)) {
    if (!m[3]) continue // comment, <script> or <style>
    const name = m[3].toLowerCase()
    if (m[2]) {
      if (!VOID.has(name)) stack.pop()
      continue
    }
    const attrs = {}
    for (const a of m[4].matchAll(ATTR)) attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? '')
    const legal = (stack.length ? stack[stack.length - 1] : false) || 'data-footer-legal' in attrs
    if ((name === 'a' || name === 'area') && attrs.href !== undefined) {
      const hit = servicePathOf(attrs.href, SITE + pagePath)
      if (hit && legal) inside++
      else if (hit) {
        outside++
        problems.push(`  dist/${rel}: <${name} href="${attrs.href}"> is outside [data-footer-legal]`)
      }
    }
    if (!VOID.has(name) && !/\/\s*$/.test(m[4])) stack.push(legal)
  }
}

console.log(
  `checked ${files.length} HTML files under ${path.relative(root, dist) || '.'}: ` +
    `${inside} service-page links inside [data-footer-legal], ${outside} outside`,
)
if (problems.length) {
  console.error(`ERROR: service-page links outside the footer legal row:\n${problems.join('\n')}`)
  process.exit(1)
}
