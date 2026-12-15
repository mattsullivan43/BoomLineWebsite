// Vite plugin: exposes the published blog posts as virtual modules.
//
//   virtual:blog-index        post metadata + one lazy loader per post (small; in the main bundle)
//   virtual:blog-post/<slug>  a post's rendered HTML + table of contents (its own chunk)
//   virtual:blog-jsonld       JSON-LD per post, imported only by the server entry
//
// Markdown is rendered here, at build time. Drafts are never loaded, so no
// module, chunk or route exists for them.

import { loadPosts } from './posts.mjs'

const INDEX = 'virtual:blog-index'
const POST = 'virtual:blog-post/'
const JSONLD = 'virtual:blog-jsonld'

export default function blogPlugin() {
  let root = process.cwd()
  let cache

  const load = () => (cache ??= loadPosts(root))

  return {
    name: 'boomline-blog',
    configResolved(config) {
      root = config.root
    },
    buildStart() {
      cache = undefined
      for (const file of load().files) this.addWatchFile(file)
    },
    resolveId(id) {
      if (id === INDEX || id === JSONLD || id.startsWith(POST)) return `\0${id}`
    },
    load(id) {
      if (!id.startsWith('\0virtual:blog-')) return
      const name = id.slice(1)
      const { posts } = load()

      if (name === INDEX) {
        const loaders = posts
          .map((p) => `  ${JSON.stringify(p.meta.slug)}: () => import(${JSON.stringify(POST + p.meta.slug)}),`)
          .join('\n')
        return `export const posts = ${JSON.stringify(posts.map((p) => p.meta))}\nexport const loaders = {\n${loaders}\n}\n`
      }
      if (name === JSONLD) {
        return `export default ${JSON.stringify(Object.fromEntries(posts.map((p) => [p.meta.path, p.jsonLd])))}\n`
      }
      const post = posts.find((p) => p.meta.slug === name.slice(POST.length))
      if (!post) this.error(`No published blog post "${name.slice(POST.length)}"`)
      return `export default ${JSON.stringify(post.body)}\n`
    },
  }
}
