// 构建站点：先打包浏览器端和服务器端，再把每个页面预渲染成完整的静态 HTML。
// 用法：npm run build。设置环境变量 SITE_ORIGIN 后还会生成 canonical 和 sitemap.xml。
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import { AS_OF, SITE_ORIGIN } from '../src/site.js'

const DIST = path.resolve('dist')
fs.rmSync(DIST, { recursive: true, force: true })

console.log('building client bundle…')
await build({ logLevel: 'warn', build: { outDir: path.join(DIST, 'client'), emptyOutDir: true } })

console.log('building server bundle…')
await build({
  logLevel: 'warn',
  build: {
    ssr: 'src/entry-server.js',
    outDir: path.join(DIST, 'server'),
    emptyOutDir: true,
  },
})

const { render, routes } = await import(
  pathToFileURL(path.join(DIST, 'server', 'entry-server.js')).href
)
const template = fs.readFileSync(path.join(DIST, 'client', 'index.html'), 'utf8')
const mount = /<div id="app"><\/div>/
if (!mount.test(template)) throw new Error('index.html 里找不到 <div id="app"></div>，无法注入预渲染内容')

const urls = [...(await routes()), '/page-not-found/']
console.log(`prerendering ${urls.length} pages…`)
for (const url of urls) {
  const notFound = url === '/page-not-found/'
  const { html, head, problems } = await render(url)
  // 渲染出错时 Vue 可能只打印警告而输出残缺的页面。空页面或缺部件的页面对搜索引擎是有害的，所以直接让构建失败。
  if (problems.length) {
    throw new Error(`预渲染 ${url} 时出现了 ${problems.length} 条错误或警告，构建中止：\n` + problems.join('\n'))
  }
  if (!html.includes('<h1') && !notFound) {
    throw new Error(`预渲染 ${url} 得到的 HTML 里没有正文标题，构建中止`)
  }
  for (const part of ['<header', '<nav', '<main']) {
    if (!html.includes(part)) throw new Error(`预渲染 ${url} 的 HTML 缺少 ${part}…>，构建中止`)
  }
  if (!head.html.includes('<title>') || !head.html.includes('name="description"')) {
    throw new Error(`预渲染 ${url} 缺少标题或描述，构建中止`)
  }
  let page = template.replace(mount, () => `<div id="app">${html}</div>`)
  if (/<\/title>/.test(page)) page = page.replace(/<title>[\s\S]*?<\/title>/, () => head.html)
  else page = page.replace('</head>', () => head.html + '\n</head>')

  const file = notFound
    ? path.join(DIST, 'client', '404.html')
    : url === '/'
      ? path.join(DIST, 'client', 'index.html')
      : path.join(DIST, 'client', url.slice(1), 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, page)
  console.log('  ', notFound ? '/404.html' : url)
}

// robots.txt 和 sitemap.xml
const robots = ['User-agent: *', 'Allow: /']
if (SITE_ORIGIN) robots.push('', `Sitemap: ${SITE_ORIGIN}/sitemap.xml`)
fs.writeFileSync(path.join(DIST, 'client', 'robots.txt'), robots.join('\n') + '\n')

if (SITE_ORIGIN) {
  const esc = (s) => s.replace(/&/g, '&amp;')
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls
      .filter((u) => u !== '/page-not-found/')
      .map((u) => `  <url><loc>${esc(SITE_ORIGIN + u)}</loc><lastmod>${AS_OF}</lastmod></url>`)
      .join('\n') +
    '\n</urlset>\n'
  fs.writeFileSync(path.join(DIST, 'client', 'sitemap.xml'), xml)
}

fs.rmSync(path.join(DIST, 'server'), { recursive: true, force: true })
console.log('done. static site is in dist/client')
