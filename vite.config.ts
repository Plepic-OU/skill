/// <reference types="vitest/config" />
import { createHash } from 'node:crypto'
import { defineConfig, type Plugin } from 'vite'
import { transform } from 'lightningcss'
import react from '@vitejs/plugin-react'

const REMOTE_STYLESHEET = /<link\s+rel="stylesheet"\s+href="(https:\/\/[^"]+)"([^>]*)\/>/g

// The build fetches the cross-origin stylesheets index.html links and inlines them,
// so the first paint waits on no other host. Dev keeps the live links.
function inlineRemoteStylesheets(): Plugin {
  return {
    name: 'inline-remote-stylesheets',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      async handler(html) {
        const links = [...html.matchAll(REMOTE_STYLESHEET)]
        const styles = await Promise.all(
          links.map(async ([, href, attributes]) => {
            const response = await fetch(href)
            if (!response.ok) throw new Error(`${href}: HTTP ${response.status}`)
            const bytes = Buffer.from(await response.arrayBuffer())
            const integrity = /integrity="([^"]+)"/.exec(attributes)?.[1]
            const digest = `sha384-${createHash('sha384').update(bytes).digest('base64')}`
            if (integrity && integrity !== digest) throw new Error(`${href}: integrity mismatch`)
            const { code } = transform({ filename: href, code: bytes, minify: true })
            return `<style>${code.toString()}</style>`
          }),
        )
        return links.reduce((out, [link], i) => out.replace(link, styles[i]), html)
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), inlineRemoteStylesheets()],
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
      '.stryker-tmp',
      'preview',
      'firestore-tests',
    ],
  },
})
