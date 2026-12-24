import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory } from 'vue-router'
import { createApp } from './app.js'
import { buildHead } from './head.js'
import { loadSite } from '../build/content.js'

// 整个预渲染过程共用一份页面数据和高亮器
let sitePromise = null
const site = () => (sitePromise ??= loadSite())

/** 预渲染一个地址，返回页面 HTML 和对应的 <head> 内容。 */
export async function render(url) {
  const pages = await site()
  const page = Object.values(pages).find((p) => p.route === url)
  const { app, router } = createApp(createMemoryHistory(url))
  await router.push(url)
  await router.isReady()

  // Vue 在渲染出错时通常只打印日志并跳过出错的组件。这里把日志收集起来交给构建脚本判断，
  // 否则缺少导航或侧边栏的页面会被当成正常页面输出。
  const problems = []
  const originalError = console.error
  const originalWarn = console.warn
  console.error = (...args) => problems.push(args.map(String).join(' '))
  console.warn = (...args) => problems.push(args.map(String).join(' '))
  let html = ''
  try {
    html = await renderToString(app)
  } finally {
    console.error = originalError
    console.warn = originalWarn
  }
  const head = buildHead(
    page
      ? { ...page.meta, route: page.route, home: page.meta.layout === 'home' }
      : { title: '页面不存在', route: url, home: false, description: '你访问的页面不存在。' },
    { noindex: !page },
  )
  return { html, head, problems }
}

/** 所有可以预渲染的地址。 */
export async function routes() {
  const pages = await site()
  return Object.values(pages).map((p) => p.route)
}
