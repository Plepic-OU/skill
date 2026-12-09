/// <reference types="vitest/config" />
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { defineConfig, type Plugin } from 'vite'
import { transform } from 'lightningcss'
import react from '@vitejs/plugin-react'

const STYLESHEET_LINK =
  /<link\s+rel="stylesheet"\s+href="https:\/\/plepic\.com\/css\/styles\.css"\s*\/>/
const FONT_URL = /url\(["']?\.\.\/fonts\/([^"')]+)["']?\)/g

// public-web CI builds this app against a pull request's stylesheet through PLEPIC_STYLESHEET.
const stylesheetUrl = process.env.PLEPIC_STYLESHEET ?? 'https://plepic.com/css/styles.css'

async function read(url: string): Promise<Buffer> {
  if (url.startsWith('file:')) return readFile(fileURLToPath(url))
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return Buffer.from(await response.arrayBuffer())
}

// The build inlines plepic.com's stylesheet, so the first paint waits on no other host.
// It also copies the fonts that stylesheet names into the output, and stamps the
// stylesheet's hash into index.html so pages.yml can tell when plepic.com has changed.
// Dev keeps the live link.
function inlineStylesheet(): Plugin {
  let css = ''
  let hash = ''
  return {
    name: 'inline-plepic-stylesheet',
    apply: 'build',
    async buildStart() {
      const bytes = await read(stylesheetUrl)
      hash = createHash('sha256').update(bytes).digest('hex')
      const source = bytes.toString()
      const fonts = [...source.matchAll(FONT_URL)].map(([, name]) => name)
      for (const name of fonts) {
        const font = await read(new URL(`../fonts/${name}`, stylesheetUrl).href)
        this.emitFile({ type: 'asset', fileName: `fonts/${name}`, source: font })
      }
      const rewritten = source.replace(FONT_URL, 'url(/fonts/$1)')
      css = transform({
        filename: stylesheetUrl,
        code: Buffer.from(rewritten),
        minify: true,
      }).code.toString()
    },
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html.replace(
          STYLESHEET_LINK,
          () =>
            `<meta name="plepic-stylesheet" content="sha256-${hash}" />\n    <style>${css}</style>`,
        ),
    },
  }
}

const SPRITE = /<svg class="svg-sprite"[\s\S]*?<\/svg>/

// Pictograms come from plepic.com's training page, next to the stylesheet. The build
// throws when an id the app uses is missing from it.
function pictogramSprite(): Plugin {
  let building = false
  return {
    name: 'plepic-pictogram-sprite',
    configResolved: (config) => {
      building = config.command === 'build'
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const page = (await read(new URL('../training/index.html', stylesheetUrl).href)).toString()
        const sprite = SPRITE.exec(page)?.[0]
        if (!sprite) throw new Error(`no pictogram sprite in ${stylesheetUrl}`)
        if (building) {
          const data = await readFile(
            new URL('./src/data/skill-trees.json', import.meta.url),
            'utf8',
          )
          const used = [...data.matchAll(/"(?:levelIcon|icon)": "([a-z]+)"/g)].map((m) => m[1])
          used.push('link', 'verified', 'medal')
          for (const id of used) {
            if (!sprite.includes(`id="i-${id}"`))
              throw new Error(`pictogram i-${id} missing from ${stylesheetUrl}`)
          }
        }
        return html.replace('<body>', () => `<body>\n    ${sprite}`)
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), inlineStylesheet(), pictogramSprite()],
  build: {
    outDir: 'web',
  },
  server: {
    open: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
    css: true,
    exclude: [
      '**/node_modules/**',
      '.features-gen',
      'e2e',
      'design',
      '.stryker-tmp',
      'preview',
      'firestore-tests',
    ],
  },
})
