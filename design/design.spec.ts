import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const PLEPIC_ORIGIN = 'https://plepic.com'
const APP_ORIGIN = 'https://skill.plepic.com'
const FLOOR_PX = 12
const SHARED = '/shared/3-2-1-normal'

const FIRST_LEVEL = '[data-skill-name] button[aria-expanded]'

const STATES: Record<string, (page: Page) => Promise<void>> = {
  landing: async (page) => {
    await page.goto('/')
  },
  'level open': async (page) => {
    await page.goto('/')
    await page.locator(FIRST_LEVEL).first().click()
    await expect(page.locator(FIRST_LEVEL).first()).toHaveAttribute('aria-expanded', 'true')
  },
  'sign-in dialog': async (page) => {
    await page.goto('/')
    await page.getByRole('button', { name: 'Sign in to save' }).click()
    await expect(page.getByRole('dialog')).toBeVisible()
  },
  'shared result': async (page) => {
    await page.goto(SHARED)
  },
}

// Visible text nodes with their rendered size: font-size times the element's CSS zoom.
function measureText() {
  const sizes: { text: string; px: number; tag: string }[] = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = (node.textContent ?? '').trim()
    const el = node.parentElement
    if (!text || !el || el.closest('[inert], script, style')) continue
    const rect = el.getBoundingClientRect()
    if (rect.width <= 1 || rect.height <= 1) continue
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    const zoom = (el as Element & { currentCSSZoom: number }).currentCSSZoom
    sizes.push({ text, px: parseFloat(getComputedStyle(el).fontSize) * zoom, tag: el.tagName })
  }
  return sizes
}

// plepic.com's guard measures running text as the size carrying most characters of <main> paragraphs.
// The app sets sentences in divs and list items too, so this counts the direct text of every shown
// block outside the header, footer, buttons and headings.
function measureRunningText() {
  const chars = new Map<number, number>()
  const px = (el: Element) =>
    parseFloat(getComputedStyle(el).fontSize) *
    (el as Element & { currentCSSZoom: number }).currentCSSZoom
  for (const el of document.querySelectorAll('#root *')) {
    if (
      el.closest(
        'header, footer, button, h1, h2, h3, h4, h5, h6, [hidden], [inert], .sr-only, .visually-hidden, [class*="srOnly"]',
      )
    )
      continue
    const rect = el.getBoundingClientRect()
    if (rect.width <= 1 || rect.height <= 1) continue
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
    let own = 0
    for (const n of el.childNodes)
      if (n.nodeType === Node.TEXT_NODE) own += (n.textContent ?? '').trim().length
    if (own) chars.set(px(el), (chars.get(px(el)) ?? 0) + own)
  }
  return [...chars].sort((a, b) => b[1] - a[1])[0][0]
}

async function expectNoSmallText(page: Page) {
  const small = (await page.evaluate(measureText)).filter((s) => s.px < FLOOR_PX - 0.05)
  expect(small.map((s) => `${s.px.toFixed(1)}px ${s.tag} "${s.text.slice(0, 30)}"`)).toEqual([])
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    window.scrollTo(10_000, 0)
    return { scrollX: window.scrollX, extra: document.documentElement.scrollWidth - innerWidth }
  })
  expect(overflow).toEqual({ scrollX: 0, extra: expect.any(Number) })
  expect(overflow.extra).toBeLessThanOrEqual(0)
}

const SCREENS = [
  {
    name: '1920x950 at 1x',
    viewport: { width: 1920, height: 950 },
    deviceScaleFactor: 1,
    desktop: true,
  },
  {
    name: '1536x730 at 1.25x',
    viewport: { width: 1536, height: 730 },
    deviceScaleFactor: 1.25,
    desktop: true,
  },
  { name: '390x844', viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, desktop: false },
  { name: '320x640', viewport: { width: 320, height: 640 }, deviceScaleFactor: 1, desktop: false },
]

for (const screen of SCREENS) {
  test.describe(`type and layout at ${screen.name}`, () => {
    test.use({ viewport: screen.viewport, deviceScaleFactor: screen.deviceScaleFactor })

    for (const [state, open] of Object.entries(STATES)) {
      test(`${state}: no text under ${FLOOR_PX}px, no horizontal overflow`, async ({ page }) => {
        await open(page)
        await expectNoSmallText(page)
        await expectNoHorizontalOverflow(page)
      })
    }

    if (screen.desktop) {
      test('running text is 18 to 21px', async ({ page }) => {
        await STATES['level open'](page)
        const px = await page.evaluate(measureRunningText)
        expect(px).toBeGreaterThanOrEqual(18)
        expect(px).toBeLessThanOrEqual(21)
      })
    }
  })
}

test.describe('axe', () => {
  for (const viewport of [
    { width: 1920, height: 950 },
    { width: 390, height: 844 },
  ]) {
    for (const [state, open] of Object.entries(STATES)) {
      test(`${state} at ${viewport.width}px: no serious or critical violations`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.setViewportSize(viewport)
        await open(page)
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
        expect(
          serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
        ).toEqual([])
      })
    }
  }
})

test('every level open: no em-dash in the rendered text', async ({ page }) => {
  await page.goto('/')
  const levels = page.locator(FIRST_LEVEL)
  for (let i = 0; i < (await levels.count()); i++) {
    await levels.nth(i).click()
  }
  expect(await page.locator('body').innerText()).not.toContain('—')
})

test('level and sign-in buttons are 44px tall on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const heights = await Promise.all([
    page.locator(FIRST_LEVEL).first().boundingBox(),
    page.getByRole('button', { name: 'Sign in to save' }).boundingBox(),
  ])
  for (const box of heights) expect((box as { height: number }).height).toBeGreaterThanOrEqual(44)
})

// The header and footer are plepic.com's. This reads plepic.com's page and the app's and
// compares the lockup's geometry and every link, so a change there cannot pass unnoticed.
function readChrome(base: string) {
  const normalise = (href: string) => {
    const url = new URL(href, base)
    return url.protocol.startsWith('http') ? `${url.origin}${url.pathname}${url.hash}` : url.href
  }
  const lockup = document.querySelector('.header .logo-butterfly') as Element
  const geometry = [
    lockup.getAttribute('viewBox'),
    ...[...lockup.children].map((c) =>
      [
        c.tagName,
        ...c
          .getAttributeNames()
          .sort()
          .map((n) => `${n}=${c.getAttribute(n)}`),
      ].join(' '),
    ),
  ]
  const links = [...document.querySelectorAll('.header a, .footer a')].map(
    (a) =>
      `${a.getAttribute('aria-label') ?? (a.textContent as string).replace(/\s+/g, ' ').trim()} -> ${normalise(a.getAttribute('href') as string)}`,
  )
  return { geometry, links }
}

// PLEPIC_STYLESHEET may be a file: or http://localhost URL; the page sits beside css/. Its relative links read as plepic.com's.
const plepicPageUrl = process.env.PLEPIC_STYLESHEET
  ? new URL('../index.html', process.env.PLEPIC_STYLESHEET).href
  : `${PLEPIC_ORIGIN}/`

test('header and footer match plepic.com', async ({ page }) => {
  await page.goto(plepicPageUrl)
  const plepic = await page.evaluate(readChrome, `${PLEPIC_ORIGIN}/`)
  expect(plepic.links.length).toBeGreaterThan(8)

  await page.goto('/')
  const app = await page.evaluate(readChrome, `${APP_ORIGIN}/`)
  const github = 'GitHub -> https://github.com/Plepic-OU/skill'
  expect(app.links.filter((l) => l === github)).toHaveLength(1)
  expect(app.links.filter((l) => l !== github)).toEqual(plepic.links)
  expect(app.geometry).toEqual(plepic.geometry)
})
