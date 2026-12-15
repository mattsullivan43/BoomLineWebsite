// Tiny build-time Markdown renderer for blog posts (content/blog/*.md).
// Runs in Node only (Vite plugin), so none of this ships to the browser: the
// client gets finished HTML.
//
// Supports what the posts use: H1-H4 with ids, paragraphs, bold, italic,
// inline code, links, unordered / ordered lists, task-list items, tables,
// fenced code blocks (``` or ~~~), block quotes and horizontal rules.
// Nested lists and raw HTML are not supported; nested lists throw so a post
// that needs them fails loudly instead of rendering wrong.

export const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Plain text of an HTML fragment produced by this renderer. */
export const htmlToText = (html) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()

export const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section'

function inline(src, opts) {
  const held = []
  const hold = (html) => `\u0000${held.push(html) - 1}\u0000`

  // Code spans and links are swapped for tokens so their contents are not
  // touched by the emphasis rules.
  let s = src.replace(/`([^`]+)`/g, (_, code) => hold(`<code>${escapeHtml(code)}</code>`))
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text, href) => {
    const label = inline(text, opts)
    const url = opts.rewriteLink ? opts.rewriteLink(href, htmlToText(label)) : href
    // rewriteLink returns null to drop a link: its text stays, the <a> goes.
    if (url === null) return hold(label)
    return hold(`<a href="${escapeHtml(url)}">${label}</a>`)
  })
  s = escapeHtml(s)
  s = s.replace(/\*\*([^*]+(?:\*[^*]+)*?)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/(^|[^*])\*([^*\s](?:[^*]*[^*\s])?)\*(?!\*)/g, '$1<em>$2</em>')
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => held[Number(i)])
}

const FENCE = /^(```|~~~)/
const HEADING = /^(#{1,4})\s+(.+?)\s*#*$/
const HR = /^(-{3,}|\*{3,}|_{3,})$/
const LIST = /^([-*+]|\d+[.)])\s+(.*)$/
const TABLE_RULE = /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/
const COMMENT = /^<!--.*-->$/

const cells = (line) =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim())

/**
 * Render Markdown to a list of blocks: { type, html } plus `level`, `id` and
 * `text` on headings. Join the `html` fields for the page body.
 */
export function renderBlocks(markdown, opts = {}) {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n')
  const blocks = []
  const ids = new Map()
  const uniqueId = (text) => {
    const base = slugify(text)
    const n = (ids.get(base) ?? 0) + 1
    ids.set(base, n)
    return n === 1 ? base : `${base}-${n}`
  }
  const startsBlock = (line, next) =>
    FENCE.test(line) ||
    HEADING.test(line) ||
    HR.test(line.trim()) ||
    LIST.test(line) ||
    line.startsWith('>') ||
    (line.trim().startsWith('|') && next !== undefined && TABLE_RULE.test(next.trim()))

  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed || COMMENT.test(trimmed)) {
      i++
      continue
    }

    const fence = line.match(FENCE)
    if (fence) {
      const body = []
      i++
      while (i < lines.length && !lines[i].startsWith(fence[1])) body.push(lines[i++])
      if (i >= lines.length) throw new Error(`Unclosed ${fence[1]} code block`)
      i++
      blocks.push({
        type: 'code',
        html:
          '<div class="blog-template">' +
          '<div class="blog-template-bar"><span>Template</span>' +
          '<button type="button" class="blog-copy" data-copy>Copy</button></div>' +
          `<pre><code>${escapeHtml(body.join('\n'))}</code></pre></div>`,
      })
      continue
    }

    const heading = line.match(HEADING)
    if (heading) {
      const level = heading[1].length
      const html = inline(heading[2], opts)
      const text = htmlToText(html)
      const id = uniqueId(text)
      blocks.push({ type: 'heading', level, id, text, html: `<h${level} id="${id}">${html}</h${level}>` })
      i++
      continue
    }

    if (HR.test(trimmed)) {
      blocks.push({ type: 'hr', html: '<hr />' })
      i++
      continue
    }

    if (trimmed.startsWith('|') && lines[i + 1] !== undefined && TABLE_RULE.test(lines[i + 1].trim())) {
      const head = cells(line)
      const rows = []
      i += 2
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(cells(lines[i++]))
      blocks.push({
        type: 'table',
        html:
          '<div class="blog-table-wrap"><table><thead><tr>' +
          head.map((c) => `<th scope="col">${inline(c, opts)}</th>`).join('') +
          '</tr></thead><tbody>' +
          rows
            .map((r) => `<tr>${head.map((_, n) => `<td>${inline(r[n] ?? '', opts)}</td>`).join('')}</tr>`)
            .join('') +
          '</tbody></table></div>',
      })
      continue
    }

    if (line.startsWith('>')) {
      const quoted = []
      while (i < lines.length && lines[i].startsWith('>')) quoted.push(lines[i++].replace(/^>\s?/, ''))
      const inner = renderBlocks(quoted.join('\n'), opts)
      blocks.push({ type: 'quote', html: `<blockquote>${inner.map((b) => b.html).join('')}</blockquote>` })
      continue
    }

    const first = line.match(LIST)
    if (first) {
      const ordered = /\d/.test(first[1])
      const items = []
      while (i < lines.length) {
        const item = lines[i].match(LIST)
        if (item && /\d/.test(item[1]) === ordered) {
          items.push(item[2])
        } else if (/^\s+\S/.test(lines[i]) && items.length) {
          if (LIST.test(lines[i].trim())) throw new Error(`Nested lists are not supported: "${lines[i].trim()}"`)
          items[items.length - 1] += ` ${lines[i].trim()}`
        } else break
        i++
      }
      const tasks = items.map((t) => t.match(/^\[([ xX])\]\s+(.*)$/))
      const isTaskList = tasks.every(Boolean)
      const tag = ordered ? 'ol' : 'ul'
      const body = items
        .map((text, n) => {
          if (!isTaskList) return `<li>${inline(text, opts)}</li>`
          const done = tasks[n][1] !== ' '
          // A drawn box, not an <input>: nothing for assistive tech to announce
          // as a control, and it prints.
          return `<li><span class="blog-check${done ? ' is-done' : ''}" aria-hidden="true"></span><span>${inline(tasks[n][2], opts)}</span></li>`
        })
        .join('')
      blocks.push({ type: 'list', html: `<${tag}${isTaskList ? ' class="blog-tasks"' : ''}>${body}</${tag}>` })
      continue
    }

    const para = [trimmed]
    i++
    while (i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1])) para.push(lines[i++].trim())
    blocks.push({ type: 'paragraph', html: `<p>${inline(para.join(' '), opts)}</p>` })
  }

  return blocks
}
