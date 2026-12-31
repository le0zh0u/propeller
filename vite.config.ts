import fs from "node:fs"
import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'

/**
 * Serves the pre-rendered HTML for the clean URLs during `vite preview`,
 * mirroring the rewrite rules that vercel.json applies in production.
 */
function prerenderPreview(): Plugin {
  const dist = path.resolve(__dirname, "dist")

  const pageFile = (urlPath: string): string | null => {
    const clean = urlPath.replace(/\/+$/, "") || "/"
    const candidates = clean === "/" ? ["index.html"] : [`${clean.slice(1)}/index.html`]

    for (const candidate of candidates) {
      const file = path.join(dist, candidate)
      if (file.startsWith(dist) && fs.existsSync(file)) return file
    }
    return null
  }

  return {
    name: "prerender-preview",
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = decodeURIComponent((req.url || "/").split("?")[0])
        if (urlPath === "/" || urlPath.endsWith(".html") || urlPath.startsWith("/assets/")) {
          return next()
        }

        const file = pageFile(urlPath)
        if (!file) return next()

        res.setHeader("Content-Type", "text/html; charset=utf-8")
        fs.createReadStream(file).pipe(res)
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // Absolute asset paths: the site lives at the domain root and every route
  // (including /news/<slug>) is a real path now that the router has no hash.
  base: '/',
  plugins: [
    react(),
    // The inspector is a development aid — keep its `code-path` attributes out
    // of the pre-rendered HTML that crawlers read.
    ...(command === 'serve' ? [inspectAttr()] : []),
    prerenderPreview(),
  ],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
