// 本地预览构建产物：一个最小的静态文件服务器，行为和常见的静态托管一致。
// 用法：node scripts/preview.mjs [端口]
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const ROOT = path.resolve('dist/client')
const PORT = Number(process.argv[2] || process.env.PORT || 4173)
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
}

if (!fs.existsSync(ROOT)) {
  console.error('找不到 dist/client，请先运行 npm run build')
  process.exit(1)
}

http
  .createServer((req, res) => {
    let pathname
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    } catch {
      res.writeHead(400).end('bad request')
      return
    }

    // 不带斜杠的页面地址补上斜杠，和 canonical 保持一致
    const clean = pathname.replace(/\/+$/, '') || '/'
    const file = path.join(ROOT, clean)
    const isPage = clean !== '/' && fs.existsSync(path.join(file, 'index.html'))
    if (isPage && pathname !== clean + '/') {
      res.writeHead(301, { Location: clean + '/' + new URL(req.url, 'http://localhost').search })
      res.end()
      return
    }

    const target = isPage
      ? path.join(file, 'index.html')
      : clean === '/'
        ? path.join(ROOT, 'index.html')
        : file
    if (!target.startsWith(ROOT) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
      res.end(fs.readFileSync(path.join(ROOT, '404.html')))
      return
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(target)] || 'application/octet-stream' })
    res.end(fs.readFileSync(target))
  })
  .listen(PORT, () => console.log(`previewing dist/client at http://localhost:${PORT}`))
