import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

const SITE = 'https://jellyman552.github.io'
const NAME = 'Jagger Nelson'

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Swap a <meta>/<title> value in the built index.html; fails the build if the tag is missing. */
function swap(html: string, re: RegExp, value: string) {
  if (!re.test(html)) throw new Error(`static-pages: no match for ${re}`)
  return html.replace(re, (_m, before: string, after: string) => before + value + after)
}

/**
 * After the build, write a real HTML file per case study (dist/projects/<slug>.html) with its own
 * title, description, canonical URL and share image, plus sitemap.xml. GitHub Pages serves
 * /projects/<slug> from <slug>.html with a 200, so crawlers and link previews see the right page
 * instead of the 404.html fallback. The React app still takes over on load, as before.
 */
function staticPages(): Plugin {
  let outDir = 'dist'
  return {
    name: 'static-pages',
    apply: 'build',
    configResolved(c) {
      outDir = c.build.outDir
    },
    closeBundle() {
      const index = readFileSync(join(outDir, 'index.html'), 'utf8')
      const dir = join(import.meta.dirname, 'src/data/projects')
      const projects = readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as { slug: string; title: string; tagline: string; order: number })
        .sort((a, b) => a.order - b.order)

      mkdirSync(join(outDir, 'projects'), { recursive: true })
      for (const p of projects) {
        const url = `${SITE}/projects/${p.slug}`
        const title = attr(`${p.title} · ${NAME}`)
        const desc = attr(p.tagline)
        const og = existsSync(join(import.meta.dirname, 'public/og', `${p.slug}.jpg`)) ? `og/${p.slug}.jpg` : 'og/home.jpg'
        let html = index
        html = swap(html, /(<title>)[^<]*(<\/title>)/, title)
        html = swap(html, /(<meta name="description" content=")[^"]*(")/, desc)
        html = swap(html, /(<meta property="og:title" content=")[^"]*(")/, title)
        html = swap(html, /(<meta property="og:description" content=")[^"]*(")/, desc)
        html = swap(html, /(<meta property="og:type" content=")[^"]*(")/, 'article')
        html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, url)
        html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, url)
        html = swap(html, /(<meta property="og:image" content=")[^"]*(")/, `${SITE}/${og}`)
        html = swap(html, /(<meta property="og:image:alt" content=")[^"]*(")/, attr(`${p.title}: ${p.tagline}`))
        writeFileSync(join(outDir, 'projects', `${p.slug}.html`), html)
      }

      const urls = [`${SITE}/`, ...projects.map((p) => `${SITE}/projects/${p.slug}`)]
      writeFileSync(
        join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${u}</loc></url>`)
          .join('\n')}\n</urlset>\n`,
      )
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticPages()],
})
