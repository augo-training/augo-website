// Single source of truth for all routes the site exposes.
// Used by prerender.ts and generate-sitemap.ts.

import { readdir, readFile } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { FEATURE_PAGE_PATHS } from '../src/data/featurePages.ts'

const here = dirname(fileURLToPath(import.meta.url))
export const ROOT = dirname(here)
export const BASE_URL = 'https://www.augotraining.com'

export const LANGS = ['en', 'de', 'pt'] as const
export const DEFAULT_LANG = 'en'

// English-only legal pages, rendered from src/content/legal/<slug>.md.
// Keep in sync with LEGAL_SLUGS in src/utils/legal.ts.
export const LEGAL_SLUGS = ['privacy', 'terms'] as const

// Paths under /:lang. Keep in sync with src/App.tsx routes.
// Empty string = lang root (e.g. /en).
export const STATIC_PATHS = [
  '',
  '/download',
  '/join',
  '/find',
  '/pricing',
  '/book-a-demo',
  '/humanedge',
  '/mcp',
  '/contact',
  '/features',
  // One page per feature, in every language: src/data/featurePages.ts.
  ...FEATURE_PAGE_PATHS,
]

// Sitemap priority per path
export const PATH_PRIORITY = {
  '': 1.0,
  '/download': 0.8,
  '/join': 0.8,
  '/find': 0.7,
  '/pricing': 0.9,
  '/book-a-demo': 0.9,
  '/humanedge': 0.9,
  // Support content for coaches who already have an account, not acquisition.
  '/mcp': 0.6,
  '/contact': 0.7,
  '/features': 0.8,
} as const

export interface SitemapAlternate {
  lang: (typeof LANGS)[number]
  url: string
}

export interface SitemapEntry {
  url: string
  priority: number
  alternates: SitemapAlternate[] | null
  xDefault: string
  changefreq: 'weekly' | 'monthly'
  /** ISO date (YYYY-MM-DD). Only set where a real change date is known. */
  lastmod?: string
}

/**
 * Date of the last commit that touched a file, as YYYY-MM-DD. The roster drives
 * the directory and every coach profile, so its commit date is the honest
 * <lastmod> for those URLs. A date stamped on every URL at every build would
 * teach crawlers to ignore the field, which is why the other entries carry none.
 * Falls back to today when git is unavailable (shallow CI checkouts still return
 * the deploy commit, which is close enough).
 */
export async function lastCommitDate(relPath: string): Promise<string> {
  try {
    const { stdout } = await promisify(execFile)(
      'git',
      ['log', '-1', '--format=%cs', '--', relPath],
      { cwd: ROOT },
    )
    const date = stdout.trim()
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date
  } catch {
    // git missing or not a repository
  }
  return new Date().toISOString().slice(0, 10)
}

export async function discoverCoachSlugs(): Promise<string[]> {
  const rosterPath = join(ROOT, 'src/data/coaches/roster.ts')
  try {
    const text = await readFile(rosterPath, 'utf8')
    const slugs = [...text.matchAll(/^\s*slug:\s*'([^']+)'/gm)].map((m) => m[1])
    return [...new Set(slugs)].sort()
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      err.code === 'ENOENT'
    ) {
      return []
    }
    throw err
  }
}

export async function discoverBlogSlugs(): Promise<string[]> {
  const blogDir = join(ROOT, 'src/content/blog')
  try {
    const entries = await readdir(blogDir)
    return entries
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''))
      .sort()
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      err.code === 'ENOENT'
    ) {
      return []
    }
    throw err
  }
}

/**
 * Support article slugs, English-only like the blog.
 *
 * Stricter than discoverBlogSlugs() because support content is authored by
 * non-engineers: files are parsed so `draft: true` articles and `href`
 * entries (answered on another page) stay out of the sitemap and prerender, and `_`-prefixed files are ignored so scratch or
 * taxonomy files can sit in the directory without becoming advertised URLs.
 * Anything listed here but not routable in src/App.tsx prerenders as NotFound
 * and gets published as a soft 404, so the filters have to match the ones in
 * src/utils/supportArticles.ts.
 */
export async function discoverSupportSlugs(): Promise<string[]> {
  const supportDir = join(ROOT, 'src/content/support')
  let entries: string[]
  try {
    entries = await readdir(supportDir)
  } catch (err: unknown) {
    if (
      typeof err === 'object' &&
      err !== null &&
      'code' in err &&
      err.code === 'ENOENT'
    ) {
      return []
    }
    throw err
  }

  const slugs: string[] = []
  for (const file of entries) {
    if (!file.endsWith('.json') || file.startsWith('_')) continue
    const raw = await readFile(join(supportDir, file), 'utf8')
    let parsed: { draft?: boolean; href?: string }
    try {
      parsed = JSON.parse(raw) as { draft?: boolean; href?: string }
    } catch (err: unknown) {
      throw new Error(`Invalid JSON in src/content/support/${file}: ${String(err)}`)
    }
    // `href` entries are answered on another page and redirect there.
    if (parsed.draft === true || parsed.href) continue
    slugs.push(file.replace(/\.json$/, ''))
  }
  return slugs.sort()
}

/**
 * Returns the list of routes to prerender, e.g.
 *   ['/en', '/de', '/pt', '/en/download', ..., '/en/blog/<slug>']
 */
export async function getAllPrerenderRoutes(): Promise<string[]> {
  const routes: string[] = []
  for (const lang of LANGS) {
    for (const path of STATIC_PATHS) {
      routes.push(`/${lang}${path}`)
    }
  }
  // Coach profiles — multilingual, mirroring the find directory.
  const coachSlugs = await discoverCoachSlugs()
  for (const lang of LANGS) {
    for (const slug of coachSlugs) {
      routes.push(`/${lang}/coaches/${slug}`)
    }
  }
  // Ironman Nice landing pages — English-only, so they stay out of STATIC_PATHS
  // (which is looped over every language) and are listed once here.
  routes.push(`/${DEFAULT_LANG}/nice-athletes`)
  routes.push(`/${DEFAULT_LANG}/nice-coaches`)
  // The coach course opt-in page — English-only for the same reason.
  routes.push(`/${DEFAULT_LANG}/irreplaceable-endurance-coach`)
  // The Racing Team program page — English-only as well.
  routes.push(`/${DEFAULT_LANG}/racing-team`)
  // The community manifesto people sign — English-only as well.
  routes.push(`/${DEFAULT_LANG}/manifesto`)
  // The Worlds postcard page. Unprefixed, since the QR on the card points at
  // augotraining.com/merci, and deliberately absent from getSitemapEntries():
  // it is for the coaches holding a card. Prerendered anyway so GitHub Pages
  // answers a scan with a 200 rather than the 404.html SPA shell.
  routes.push('/merci')
  // The Session Zero invitation. Unprefixed and English only, sent to coaches
  // one at a time, and also absent from getSitemapEntries(). Prerendered for
  // the same 200 and for the share card; the page itself renders an empty
  // body under the prerender flag, so the snapshot holds the head alone.
  routes.push('/session-zero')
  // Blog posts are English-only at launch (Substack posts are in English).
  routes.push(`/${DEFAULT_LANG}/blog`)
  const slugs = await discoverBlogSlugs()
  for (const slug of slugs) {
    routes.push(`/${DEFAULT_LANG}/blog/${slug}`)
  }
  // Support articles — English-only, same reasoning as the blog. Deliberately not
  // in STATIC_PATHS: that would prerender /de/support and /pt/support and emit
  // three-way hreflang for content that only exists in English.
  routes.push(`/${DEFAULT_LANG}/support`)
  const supportSlugs = await discoverSupportSlugs()
  for (const slug of supportSlugs) {
    routes.push(`/${DEFAULT_LANG}/support/${slug}`)
  }
  // Legal pages — English-only, the English text being the binding one.
  for (const slug of LEGAL_SLUGS) {
    routes.push(`/${DEFAULT_LANG}/${slug}`)
  }
  return routes
}

/**
 * Builds a canonical URL with a trailing slash. The slash matches what GitHub
 * Pages serves with a 200; without it the host 301-redirects /en → /en/, which
 * is what made every sitemap <loc> show up as "Page with redirect" in GSC.
 * Must stay byte-identical to getCanonicalUrl() in src/seo/seoConfig.ts.
 */
function langUrl(lang: string, path: string): string {
  return `${BASE_URL}/${lang}${path}/`
}

/**
 * Returns sitemap entries with multilingual alternates.
 * Each entry: { path, priority, alternates: [{lang, url}] }
 */
export async function getSitemapEntries(): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = []
  const rosterLastmod = await lastCommitDate('src/data/coaches/roster.ts')
  for (const path of STATIC_PATHS) {
    for (const lang of LANGS) {
      entries.push({
        url: langUrl(lang, path),
        priority: PATH_PRIORITY[path as keyof typeof PATH_PRIORITY] ?? (path.startsWith('/features/') ? 0.6 : 0.5),
        alternates: LANGS.map((l) => ({ lang: l, url: langUrl(l, path) })),
        xDefault: langUrl(DEFAULT_LANG, path),
        changefreq: 'weekly',
        ...(path === '/find' ? { lastmod: rosterLastmod } : {}),
      })
    }
  }
  // Coach profiles — multilingual with hreflang alternates.
  const coachSlugs = await discoverCoachSlugs()
  for (const slug of coachSlugs) {
    const path = `/coaches/${slug}`
    for (const lang of LANGS) {
      entries.push({
        url: langUrl(lang, path),
        priority: 0.8,
        alternates: LANGS.map((l) => ({ lang: l, url: langUrl(l, path) })),
        xDefault: langUrl(DEFAULT_LANG, path),
        changefreq: 'monthly',
        lastmod: rosterLastmod,
      })
    }
  }
  // Ironman Nice landing pages: unlinked from the site but indexable, English-only.
  const niceAthletesUrl = langUrl(DEFAULT_LANG, '/nice-athletes')
  entries.push({
    url: niceAthletesUrl,
    priority: 0.9,
    alternates: null,
    xDefault: niceAthletesUrl,
    changefreq: 'weekly',
  })
  const niceCoachesUrl = langUrl(DEFAULT_LANG, '/nice-coaches')
  entries.push({
    url: niceCoachesUrl,
    priority: 0.9,
    alternates: null,
    xDefault: niceCoachesUrl,
    changefreq: 'weekly',
  })
  // The coach course opt-in page: linked from the footer, English-only.
  const coachCourseUrl = langUrl(DEFAULT_LANG, '/irreplaceable-endurance-coach')
  entries.push({
    url: coachCourseUrl,
    priority: 0.9,
    alternates: null,
    xDefault: coachCourseUrl,
    changefreq: 'monthly',
  })
  // The Racing Team program page: linked from the footer, English-only.
  const racingTeamUrl = langUrl(DEFAULT_LANG, '/racing-team')
  entries.push({
    url: racingTeamUrl,
    priority: 0.9,
    alternates: null,
    xDefault: racingTeamUrl,
    changefreq: 'weekly',
  })
  // The community manifesto: English-only, changes as people sign.
  const manifestoUrl = langUrl(DEFAULT_LANG, '/manifesto')
  entries.push({
    url: manifestoUrl,
    priority: 0.7,
    alternates: null,
    xDefault: manifestoUrl,
    changefreq: 'weekly',
  })
  const blogIndexUrl = langUrl(DEFAULT_LANG, '/blog')
  entries.push({
    url: blogIndexUrl,
    priority: 0.8,
    alternates: null,
    xDefault: blogIndexUrl,
    changefreq: 'weekly',
  })
  const slugs = await discoverBlogSlugs()
  for (const slug of slugs) {
    const url = langUrl(DEFAULT_LANG, `/blog/${slug}`)
    entries.push({
      url,
      priority: 0.6,
      // English-only blog posts: no hreflang alternates.
      alternates: null,
      xDefault: url,
      changefreq: 'monthly',
    })
  }
  const supportIndexUrl = langUrl(DEFAULT_LANG, '/support')
  entries.push({
    url: supportIndexUrl,
    priority: 0.8,
    alternates: null,
    xDefault: supportIndexUrl,
    changefreq: 'weekly',
  })
  const supportSlugs = await discoverSupportSlugs()
  for (const slug of supportSlugs) {
    const url = langUrl(DEFAULT_LANG, `/support/${slug}`)
    entries.push({
      url,
      priority: 0.6,
      // English-only support articles: no hreflang alternates.
      alternates: null,
      xDefault: url,
      changefreq: 'monthly',
    })
  }
  // Legal pages: the commit date of the Markdown file is when the text changed.
  for (const slug of LEGAL_SLUGS) {
    const url = langUrl(DEFAULT_LANG, `/${slug}`)
    entries.push({
      url,
      priority: 0.3,
      alternates: null,
      xDefault: url,
      changefreq: 'monthly',
      lastmod: await lastCommitDate(`src/content/legal/${slug}.md`),
    })
  }
  return entries
}
