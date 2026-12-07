// Google Analytics 4. Shares the plepic.com property — skill.plepic.com is a
// subdomain of the same root domain, so no cross-domain config is needed.
// The measurement ID is public (it ships in the client bundle), not a secret.
const MEASUREMENT_ID = 'G-65CCEV6RS9'
const PRODUCTION_HOSTNAME = 'skill.plepic.com'
const DO_NOT_TRACK_ENABLED = '1'
const PROFILE_ROUTE = /^\/profile\/[^/]+\/?$/
const SHARED_ROUTE = /^\/shared\/[^/]+$/

type GtagArgs =
  | ['js', Date]
  | ['config', string, Record<string, unknown>]
  | ['event', string, Record<string, unknown>]

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: GtagArgs) => void
    // Legacy DNT surfaces lib.dom doesn't declare (Navigator.doNotTrack it does).
    doNotTrack?: string | null
  }
  interface Navigator {
    msDoNotTrack?: string | null
  }
}

/**
 * Analytics runs on the production host only, and never against a Do Not Track
 * signal (plepic.com's privacy policy promises we respect it). Excluding every
 * other hostname keeps local dev, per-PR preview envs, jsdom and E2E out of the
 * production property.
 */
export function isAnalyticsEnabled(hostname: string, doNotTrack: string | null): boolean {
  return hostname === PRODUCTION_HOSTNAME && doNotTrack !== DO_NOT_TRACK_ENABLED
}

/**
 * Route paths are reported as-is, except profile URLs (usernames stay out of
 * GA4) and shared-result URLs (one row per route, not one per level mix).
 */
export function normalizePath(path: string): string {
  if (PROFILE_ROUTE.test(path)) return '/profile/:userId'
  if (SHARED_ROUTE.test(path)) return '/shared/:levels'
  return path
}

function readDoNotTrack(): string | null {
  return navigator.doNotTrack ?? window.doNotTrack ?? navigator.msDoNotTrack ?? null
}

let enabled = false

export function initAnalytics(): void {
  enabled = isAnalyticsEnabled(window.location.hostname, readDoNotTrack())
  if (!enabled) return

  const dataLayer = (window.dataLayer ??= [])
  // gtag.js executes only `arguments` objects pushed to the dataLayer; an array
  // is stored and silently ignored, so no hit ever reaches GA4.
  window.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    dataLayer.push(arguments)
  }
  window.gtag('js', new Date())
  // send_page_view: false — the router owns page views (see usePageViewTracking),
  // so the first load isn't counted twice.
  window.gtag('config', MEASUREMENT_ID, { send_page_view: false })

  // gtag.js is 200 KB, so it loads after the page; until then the dataLayer
  // holds every hit, the first page view included.
  const loadGtag = () => {
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
    document.head.appendChild(script)
  }
  if (document.readyState === 'complete') loadGtag()
  else window.addEventListener('load', loadGtag, { once: true })
}

/**
 * GA4 otherwise reads the raw URL off window.location and document.referrer,
 * so every event sets both explicitly, with usernames normalised out.
 */
function locationParams(path: string): Record<string, string> {
  const { origin } = window.location
  const params: Record<string, string> = { page_location: `${origin}${normalizePath(path)}` }
  if (document.referrer.startsWith(`${origin}/`)) {
    params.page_referrer = `${origin}${normalizePath(new URL(document.referrer).pathname)}`
  }
  return params
}

export function trackPageView(path: string): void {
  if (!enabled) return
  window.gtag?.('event', 'page_view', {
    page_path: normalizePath(path),
    ...locationParams(path),
  })
}

export type CtaRoute = 'book_call' | 'email' | 'training_page'
export type CtaPlacement = 'landing' | 'owner' | 'visitor' | 'shared'

/** A click on one of the three conversation routes under the crest. */
export function trackCtaClick(route: CtaRoute, placement: CtaPlacement): void {
  if (!enabled) return
  window.gtag?.('event', 'cta_click', {
    cta_route: route,
    cta_placement: placement,
    ...locationParams(window.location.pathname),
  })
}

export type ShareMethod = 'result_link' | 'profile_link'

export function trackShare(method: ShareMethod): void {
  if (!enabled) return
  window.gtag?.('event', 'share', {
    method,
    content_type: 'skill_tree',
    ...locationParams(window.location.pathname),
  })
}
