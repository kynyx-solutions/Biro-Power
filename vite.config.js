import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The admin panel is its own app (admin/index.html). On the dev server, send
// /admin/<anything> to it, the way vercel.json does on the live site.
function adminFallback() {
  return {
    name: 'admin-fallback',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (/^\/admin(\/[^.]*)?(\?.*)?$/.test(req.url ?? '')) req.url = '/admin/index.html'
        else if (req.url === '/sitemap.xml') req.url = '/api/seo/sitemap.xml'
        else if (req.url === '/robots.txt') req.url = '/api/seo/robots.txt'
        next()
      })
    },
  }
}

// Serves the Express API (server/) under /api on the dev server, the way the Vercel
// function does on the live site, so `npm run dev` runs everything.
// Env comes from server/.env. Changes to server code need a dev-server restart.
function apiInProcess(mode) {
  return {
    name: 'api-in-process',
    apply: 'serve',
    async configureServer(server) {
      const env = loadEnv(mode, path.resolve(import.meta.dirname, 'server'), '')
      for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v
      let app = null
      server.middlewares.use(async (req, res, next) => {
        if (!/^\/api(\/|\?|$)/.test(req.url ?? '')) return next()
        try {
          app ??= (await import(pathToFileURL(path.resolve(import.meta.dirname, 'server/src/app.js')).href)).default
          app(req, res, next)
        } catch (err) {
          next(err)
        }
      })
    },
  }
}

// After a production build, rename dist/index.html to dist/app.html. With no index.html,
// Vercel sends every page (including "/") to /api/render, which adds the SEO <head> for
// that page and the saved content, then serves this shell.
function appShell() {
  return {
    name: 'app-shell',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(import.meta.dirname, 'dist')
      const from = path.join(dist, 'index.html')
      if (fs.existsSync(from)) fs.renameSync(from, path.join(dist, 'app.html'))
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), adminFallback(), apiInProcess(mode), appShell()],
  build: {
    // The admin's page/blog editor (Tiptap) is ~500 kB and loads only when opened; the website itself stays small.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      input: {
        main: path.resolve(import.meta.dirname, 'index.html'),
        admin: path.resolve(import.meta.dirname, 'admin/index.html'),
      },
    },
  },
}))
