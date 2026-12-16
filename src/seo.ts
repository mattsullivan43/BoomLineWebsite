// Per-route SEO metadata. Single source of truth for the prerender script
// (scripts/prerender.mjs), the generated sitemap, and client-side head
// updates on navigation (components/RouteMeta.tsx).

import { posts } from 'virtual:blog-index'
import { craneRentalFaqs } from './pages/solutions/craneRentalFaqs'

export const SITE_URL = 'https://boomline.co'

export type PageMeta = {
  path: string
  title: string
  description: string
  /** Page component file: sitemap <lastmod> and the chunk to preload. */
  source: string
  /** Extra JSON-LD for this page: one block or several (site-wide schema lives in index.html). */
  jsonLd?: object | object[]
  /** Other modules whose chunks the page needs up front (Vite manifest keys). */
  chunks?: string[]
  /** Sitemap <lastmod> (YYYY-MM-DD). Defaults to the last commit of `source`. */
  lastmod?: string
  /** og:type. Defaults to "website". */
  ogType?: 'article'
  /** Absolute og:image / twitter:image URL. Defaults to the site image. */
  image?: string
  /** article:published_time / article:modified_time, for og:type article. */
  article?: { published: string; modified: string }
  /** Content file the publish guard also scans (blog posts). */
  contentFile?: string
}

const breadcrumbs = (...items: [name: string, path: string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: canonicalUrl(path),
  })),
})

export const blogIndex = {
  title: 'Crane Operations Blog | Boomline',
  description:
    'Practical guides for crane rental companies: inspections, operator certification, dispatch, field tickets and maintenance.',
}

// /blog plus one page per published post. Drafts are left out by the blog
// plugin (scripts/blog), so they have no route, no page and no sitemap entry.
// BlogPosting / FAQPage JSON-LD for posts is added in entry-server.tsx to keep
// it out of the client bundle.
const blogPages: PageMeta[] = [
  {
    path: '/blog',
    ...blogIndex,
    source: 'src/pages/Blog.tsx',
    // Newest post edit; with no posts yet, the page's own last commit.
    lastmod: posts.map((p) => p.dateModified).sort().pop(),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        url: `${SITE_URL}/blog`,
        name: blogIndex.title,
        description: blogIndex.description,
        // An empty ItemList is not valid markup, so it is added with the first published post.
        ...(posts.length > 0 && {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: posts.map((p, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              url: p.url,
              name: p.h1,
            })),
          },
        }),
      },
      breadcrumbs(['Home', '/'], ['Blog', '/blog']),
    ],
  },
  ...posts.map(
    (p): PageMeta => ({
      path: p.path,
      title: p.titleTag,
      description: p.description,
      source: 'src/pages/BlogPost.tsx',
      chunks: [`virtual:blog-post/${p.slug}`],
      lastmod: p.dateModified,
      ogType: 'article',
      image: p.image ?? undefined,
      article: { published: p.datePublished, modified: p.dateModified },
      contentFile: p.contentFile,
    }),
  ),
]

export const pages: PageMeta[] = [
  {
    path: '/',
    title: 'Crane Rental Software | Dispatch, Equipment & Inspections | Boomline',
    description:
      'Crane rental software built for crane companies: dispatch and scheduling, field tickets, inspections, certifications and billing in one AI-native platform. Book a demo.',
    source: 'src/pages/Home.tsx',
  },
  {
    path: '/features',
    title: 'Boomline Features | Dispatch, Equipment, Billing & AI',
    description:
      'Everything from dispatch to the back office. Start small or run the full platform — we flip features on as you grow.',
    source: 'src/pages/Features.tsx',
  },
  {
    path: '/about',
    title: 'About Boomline | Crane Software Built by People Who Run Cranes',
    description:
      'Built with trusted field experts, for crane companies. A platform built around how a crane company actually runs — not bolted onto generic field-service tools that were never made for the industry.',
    source: 'src/pages/About.tsx',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      url: 'https://boomline.co/about',
      mainEntity: {
        '@type': 'Organization',
        name: 'Boomline',
        url: 'https://boomline.co',
      },
    },
  },
  {
    path: '/crane-rental-software',
    title: 'Crane Rental Management Software | Crane Hire | Boomline',
    description:
      'Crane rental management software and crane hire software for crane companies: dispatch, scheduling, field tickets, maintenance, inspections and billing. Book a demo.',
    source: 'src/pages/solutions/CraneRentalSoftware.tsx',
    // No "offers"/price fields (the site shows no prices) and no
    // "aggregateRating" (no confirmed reviews).
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'Boomline',
        url: 'https://boomline.co/crane-rental-software',
        description:
          'Boomline is crane rental management software for dispatch and scheduling, quotes, field tickets, equipment maintenance, inspections, operator certifications, and invoicing, built with field experts for crane companies.',
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'Crane Rental Management',
        operatingSystem: 'iOS, Android, Web',
        installUrl: 'https://apps.apple.com/us/app/boomline/id6764630978',
        image: 'https://boomline.co/og-image.png',
        publisher: {
          '@type': 'Organization',
          name: 'Boomline',
          url: 'https://boomline.co',
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: craneRentalFaqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  },
  {
    path: '/crane-dispatch-software',
    title: 'Crane Dispatch Software | One Board for the Day | Boomline',
    description:
      'Crane dispatch software with one board for the day. Schedule cranes and crews, dispatch employees and outside trucking at once. Book a demo.',
    source: 'src/pages/solutions/CraneDispatchSoftware.tsx',
  },
  {
    path: '/crane-scheduling-software',
    title: 'Crane Scheduling Software for Crane Companies | Boomline',
    description:
      'Crane scheduling software for crane rental companies: schedule cranes, crews and jobs on one board and a jobs calendar. Works on phone, tablet or desktop. Book a demo.',
    source: 'src/pages/solutions/CraneSchedulingSoftware.tsx',
    // No "offers"/price fields and no "aggregateRating", as on /crane-rental-software.
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Boomline',
      url: 'https://boomline.co/crane-scheduling-software',
      description:
        'Boomline is crane scheduling software for crane rental companies: one dispatch board, a jobs calendar and list, an Unscheduled Jobs pipeline, approved time off on the board, and dispatch to every employee and outside trucking partner at once. Runs on iOS, Android and the web.',
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'Crane Scheduling',
      operatingSystem: 'iOS, Android, Web',
      installUrl: 'https://apps.apple.com/us/app/boomline/id6764630978',
      image: 'https://boomline.co/og-image.png',
      publisher: {
        '@type': 'Organization',
        name: 'Boomline',
        url: 'https://boomline.co',
      },
    },
  },
  {
    path: '/crane-field-ticket-software',
    title: 'Crane Field Ticket Software | Digital Job Tickets | Boomline',
    description:
      'Crane field ticket software that replaces paper job tickets. Capture signatures in the field and link every ticket to the job for billing.',
    source: 'src/pages/solutions/CraneFieldTicketSoftware.tsx',
  },
  {
    path: '/crane-certification-tracking',
    title: 'Crane & Equipment Operator Certification Tracking | Boomline',
    description:
      'Track crane and equipment operator certifications, medical cards, and training records in one place, with alerts before anything expires.',
    source: 'src/pages/solutions/CraneCertificationTracking.tsx',
  },
  {
    path: '/crane-inspection-software',
    title: 'Crane Inspection Software | Daily Inspections | Boomline',
    description:
      'Crane inspection software for daily and monthly inspections, filed in the field, converted to PDF, and kept on each crane’s record.',
    source: 'src/pages/solutions/CraneInspectionSoftware.tsx',
  },
  {
    path: '/crane-maintenance-software',
    title: 'Crane Maintenance Software | Work Orders & Service | Boomline',
    description:
      'Crane maintenance and crane service software that tracks service intervals by hours, miles or days, manages work orders, and shows which cranes are overdue.',
    source: 'src/pages/solutions/CraneMaintenanceSoftware.tsx',
  },
  {
    path: '/terms',
    title: 'Terms & Conditions | Boomline',
    description:
      'Boomline is a business-to-business platform for crane and equipment rental management. These terms explain the rules for using Boomline, what you can expect from us, and what we expect from you.',
    source: 'src/pages/Terms.tsx',
  },
  ...blogPages,
]

export const notFoundMeta = {
  title: 'Page not found | Boomline',
  description: 'This page does not exist.',
}

export function canonicalUrl(path: string) {
  return path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`
}

export function metaFor(pathname: string) {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return pages.find((p) => p.path === clean)
}
