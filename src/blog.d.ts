// Virtual modules provided by scripts/blog/vite-plugin.mjs.

declare module 'virtual:blog-index' {
  /** Published posts only, newest first. */
  export const posts: import('./blogTypes').BlogPostMeta[]
  export const loaders: Record<string, () => Promise<{ default: import('./blogTypes').BlogPostBody }>>
}

declare module 'virtual:blog-jsonld' {
  /** JSON-LD blocks per post path. Server entry only. */
  const jsonLd: Record<string, object[]>
  export default jsonLd
}
