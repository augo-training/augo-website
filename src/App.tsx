import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useParams } from 'react-router-dom'
import LanguageLayout from './components/LanguageLayout'
import LanguageRedirect from './components/LanguageRedirect'
import LegacyRedirect from './components/LegacyRedirect'
import Home from './pages/Home'
import Join from './pages/Join'
import Find from './pages/Find'
import Pricing from './pages/Pricing'
import BookDemo from './pages/BookDemo'
import NotFound from './pages/NotFound'
import CookieConsent from './components/CookieConsent'
import CountdownBanner from './components/CountdownBanner'
import AnnouncementBanner from './components/AnnouncementBanner'
import ScrollToTop from './components/ScrollToTop'
import Download from "./pages/Download.tsx";
import HumanEdge from './pages/HumanEdge'
import CoachProfile from './pages/CoachProfile'
import ConfirmIntro from './pages/ConfirmIntro'
import BlogPost from './pages/BlogPost'
import BlogIndex from './pages/BlogIndex'
import SupportHub from './pages/SupportHub'
import SupportArticle from './pages/SupportArticle'
import NiceAthletes from './pages/NiceAthletes'
import NiceCoaches from './pages/NiceCoaches'
import CoachCourse from './pages/CoachCourse'
import Mcp from './pages/Mcp'
import Features from './pages/Features'
import FeaturePage from './pages/FeaturePage'
import Contact from './pages/Contact'
import Merci from './pages/Merci'
import RacingTeam from './pages/RacingTeam'
import Manifesto from './pages/Manifesto'
import { setupMetaPixelConsentListener } from './utils/metaPixel'

// Lazy routes. Their copy then lives in its own chunk, loaded only when somebody
// opens the page, instead of in the bundle every visitor downloads (see
// components/sessionZero/constants.ts for the why). The legal pages carry ~100 kB
// of text plus the Markdown renderer.
const SessionZero = lazy(() => import('./pages/SessionZero'))
const Legal = lazy(() => import('./pages/Legal'))

// March 26, 2026 at 20:00 Zurich time
// DST starts March 29, 2026, so March 26 is still CET (UTC+1)
// March 26 20:00 CET = March 26 19:00 UTC
const LAUNCH_DATE = new Date('2026-03-26T19:00:00Z')

function CoachSlugLegacyRedirect() {
  const { slug } = useParams<{ slug: string }>()
  return <LegacyRedirect to={`/en/coaches/${slug ?? ''}`} />
}

function CoachesIndexToFind() {
  const { lang } = useParams<{ lang: string }>()
  return <LegacyRedirect to={`/${lang ?? 'en'}/find`} />
}

function App() {
  // App-level so a decline is honoured on routes outside LanguageLayout too
  // (the top-level 404 and legacy redirects). Mixpanel needs no listener: it
  // re-reads consent on every track() and sends nothing on its own.
  useEffect(() => setupMetaPixelConsentListener(), [])

  return (
    <BrowserRouter>
      <ScrollToTop />
      <CountdownBanner targetDate={LAUNCH_DATE} />
      <AnnouncementBanner />
      <Routes>
        {/* Root: redirect to detected language */}
        <Route path="/" element={<LanguageRedirect />} />

        {/* Legacy routes: redirect to language-prefixed versions */}
        <Route path="/join" element={<LegacyRedirect to="/en/download" />} />
        <Route path="/find" element={<LegacyRedirect to="/en/find" />} />
        <Route path="/humanedge" element={<LegacyRedirect to="/en/humanedge" />} />
        <Route path="/racing-team" element={<LegacyRedirect to="/en/racing-team" />} />
        <Route path="/manifesto" element={<LegacyRedirect to="/en/manifesto" />} />
        <Route path="/book-a-demo" element={<LegacyRedirect to="/en/book-a-demo" />} />
        <Route path="/coaches" element={<LegacyRedirect to="/en/find" />} />
        <Route path="/mcp" element={<LegacyRedirect to="/en/mcp" />} />
        <Route path="/features" element={<LegacyRedirect to="/en/features" />} />
        <Route path="/contact" element={<LegacyRedirect to="/en/contact" />} />
        <Route path="/coaches/:slug" element={<CoachSlugLegacyRedirect />} />
        {/* /help is the URL people type and paste, even though the section is /support. */}
        <Route path="/support" element={<LegacyRedirect to="/en/support" />} />
        <Route path="/help" element={<LegacyRedirect to="/en/support" />} />
        {/* Short legal URLs; the webapp's old /privacy and /terms redirect here. */}
        <Route path="/privacy" element={<LegacyRedirect to="/en/privacy" />} />
        <Route path="/terms" element={<LegacyRedirect to="/en/terms" />} />

        {/* Worlds postcard page. Unprefixed because the printed QR points at
            /merci, and nothing on the site links to it. A static path outranks
            /:lang, so it is never mistaken for a language prefix. */}
        <Route path="/merci" element={<Merci />} />

        {/* Invitation to Future of Coaching: Session Zero. Unprefixed, unlinked,
            not in the sitemap, noindex, and the body renders only in the
            browser so the prerendered HTML carries the head alone. */}
        <Route
          path="/session-zero"
          element={
            <Suspense fallback={null}>
              <SessionZero />
            </Suspense>
          }
        />

        {/* Language-prefixed routes */}
        <Route path="/:lang" element={<LanguageLayout />}>
          <Route index element={<Home />} />
          <Route path="download" element={<Download />} />
          <Route path="join" element={<Join />} />
          <Route path="find" element={<Find />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="book-a-demo" element={<BookDemo />} />
          <Route path="humanedge" element={<HumanEdge />} />
          <Route path="mcp" element={<Mcp />} />
          <Route path="features" element={<Features />} />
          <Route path="features/:slug" element={<FeaturePage />} />
          <Route path="contact" element={<Contact />} />
          {/* Standalone ad landing pages — nothing on the site links to them. */}
          <Route path="nice-athletes" element={<NiceAthletes />} />
          <Route path="nice-coaches" element={<NiceCoaches />} />
          <Route path="irreplaceable-endurance-coach" element={<CoachCourse />} />
          {/* The Racing Team program page, English-only like the course page. */}
          <Route path="racing-team" element={<RacingTeam />} />
          <Route path="manifesto" element={<Manifesto />} />
          <Route path="coaches" element={<CoachesIndexToFind />} />
          <Route path="coaches/:slug" element={<CoachProfile />} />
          {/* The link in the "confirm your email" message for coach intros. Unlinked, noindex. */}
          <Route path="confirm-intro" element={<ConfirmIntro />} />
          <Route path="blog" element={<BlogIndex />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="support" element={<SupportHub />} />
          <Route path="support/:slug" element={<SupportArticle />} />
          {/* Legal pages, English-only like the blog (see pages/Legal.tsx). */}
          <Route path="privacy" element={<Suspense fallback={null}><Legal slug="privacy" /></Suspense>} />
          <Route path="terms" element={<Suspense fallback={null}><Legal slug="terms" /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <CookieConsent />
    </BrowserRouter>
  )
}

export default App
