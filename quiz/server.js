import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

const files = new Map(
  [
    'index.html',
    'app.js',
    'style.css',
    'engine.js',
    'compare.js',
    'facts.js',
    'progress.js',
  ].map((name) => ['/' + name, new URL('./public/' + name, import.meta.url)]),
)
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript' }
export const server = createServer((req, res) => {
  const path = req.url.split('?')[0]
  const file = files.get(path === '/' ? '/index.html' : path)
  if (!file || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404)
    return res.end()
  }
  res.writeHead(200, {
    'Content-Type': types[file.pathname.split('.').pop()] + '; charset=utf-8',
    'Cache-Control': 'no-cache',
    'Content-Security-Policy':
      "default-src 'self'; base-uri 'none'; frame-ancestors 'none'",
  })
  res.end(readFileSync(file))
})
if (import.meta.main) {
  const port = Number(process.env.PORT || 3000)
  server.listen(port, '127.0.0.1', () =>
    console.log('Orbitly at http://127.0.0.1:' + port),
  )
}
