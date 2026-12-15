// Shapes of the data the blog Vite plugin (scripts/blog) hands to the app.

export type BlogPostMeta = {
  slug: string
  /** Route path: /blog/<slug> */
  path: string
  /** Canonical URL */
  url: string
  h1: string
  titleTag: string
  description: string
  /** YYYY-MM-DD */
  datePublished: string
  dateModified: string
  datePublishedText: string
  dateModifiedText: string
  readMinutes: number
  hero: { src: string; alt: string; width: number; height: number } | null
  /** Absolute hero image URL for og:image, when the post has one. */
  image: string | null
  /** Markdown source, relative to the repo root. */
  contentFile: string
}

export type BlogPostBody = {
  /** Post body rendered from Markdown at build time. */
  html: string
  toc: { id: string; text: string }[]
}
