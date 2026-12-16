import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { loaders, posts } from 'virtual:blog-index'
import Layout from './components/Layout'
import RouteMeta from './components/RouteMeta'

// Each page is its own chunk so visitors download only the page they open.
// scripts/prerender.mjs adds a <link rel="modulepreload"> for the page's chunk.
const Home = lazy(() => import('./pages/Home'))
const About = lazy(() => import('./pages/About'))
const Features = lazy(() => import('./pages/Features'))
const Terms = lazy(() => import('./pages/Terms'))
const NotFound = lazy(() => import('./pages/NotFound'))
const CraneRentalSoftware = lazy(() => import('./pages/solutions/CraneRentalSoftware'))
const CraneDispatchSoftware = lazy(() => import('./pages/solutions/CraneDispatchSoftware'))
const CraneSchedulingSoftware = lazy(() => import('./pages/solutions/CraneSchedulingSoftware'))
const CraneFieldTicketSoftware = lazy(() => import('./pages/solutions/CraneFieldTicketSoftware'))
const CraneCertificationTracking = lazy(() => import('./pages/solutions/CraneCertificationTracking'))
const CraneInspectionSoftware = lazy(() => import('./pages/solutions/CraneInspectionSoftware'))
const CraneMaintenanceSoftware = lazy(() => import('./pages/solutions/CraneMaintenanceSoftware'))

const Blog = lazy(() => import('./pages/Blog'))

// One route per published post (drafts are not in `posts`, so their URLs fall
// through to NotFound). Each post's HTML is its own chunk, loaded with the
// shared post template.
const blogPosts = posts.map((post) => ({
  post,
  Page: lazy(async () => {
    const [template, body] = await Promise.all([import('./pages/BlogPost'), loaders[post.slug]()])
    const BlogPost = template.default
    return { default: () => <BlogPost post={post} body={body.default} /> }
  }),
}))

export default function App() {
  return (
    <>
      <RouteMeta />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/features" element={<Features />} />
          <Route path="/about" element={<About />} />
          <Route path="/crane-rental-software" element={<CraneRentalSoftware />} />
          <Route path="/crane-dispatch-software" element={<CraneDispatchSoftware />} />
          <Route path="/crane-scheduling-software" element={<CraneSchedulingSoftware />} />
          <Route path="/crane-field-ticket-software" element={<CraneFieldTicketSoftware />} />
          <Route path="/crane-certification-tracking" element={<CraneCertificationTracking />} />
          <Route path="/crane-inspection-software" element={<CraneInspectionSoftware />} />
          <Route path="/crane-maintenance-software" element={<CraneMaintenanceSoftware />} />
          <Route path="/blog" element={<Blog />} />
          {blogPosts.map(({ post, Page }) => (
            <Route key={post.slug} path={post.path} element={<Page />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route
          path="/terms"
          element={
            <Suspense fallback={null}>
              <Terms />
            </Suspense>
          }
        />
      </Routes>
    </>
  )
}
