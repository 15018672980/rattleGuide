// 生成每个页面的 <head> 内容。只在服务端预渲染时运行。
import { AS_OF, SITE_DESC, SITE_NAME, SITE_ORIGIN } from './site.js'

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** @param {{ title: string, description?: string, route: string, home: boolean, head?: any[] }} page */
export function buildHead(page, { noindex = false } = {}) {
  const title = page.home ? SITE_NAME : `${page.title} | ${SITE_NAME}`
  const description = page.description || SITE_DESC
  const url = SITE_ORIGIN ? SITE_ORIGIN + page.route : ''
  const ld = []

  // 页面 frontmatter 里的 head 字段：[标签, 属性, 内联内容]
  const extra = (page.head || []).map(([tag, attrs, inner]) => {
    if (tag === 'script' && inner) {
      ld.push(inner)
      return ''
    }
    return `<${tag}${Object.entries(attrs || {})
      .map(([k, v]) => ` ${k}="${escapeHtml(v)}"`)
      .join('')}>`
  })

  if (page.home) {
    ld.push(
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        description: SITE_DESC,
        inLanguage: 'zh-CN',
        ...(url ? { url } : {}),
      }),
    )
    ld.push(
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: '关于 Rattle（Anthropic 的形式化验证编程语言）',
        description: SITE_DESC,
        inLanguage: 'zh-CN',
        ...(url ? { url } : {}),
      }),
    )
  }

  const meta = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow'}">`,
  ]

  const openGraph = [
    ['property', 'og:type', page.home ? 'website' : 'article'],
    ['property', 'og:site_name', SITE_NAME],
    ['property', 'og:locale', 'zh_CN'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['name', 'twitter:card', 'summary'],
  ]
  for (const [attr, key, value] of openGraph) meta.push(`<meta ${attr}="${key}" content="${escapeHtml(value)}">`)
  // 不收录的页面（404）不输出规范链接和地址，避免搜索引擎把它和某个地址关联起来
  if (url && !noindex) {
    meta.push(`<link rel="canonical" href="${escapeHtml(url)}">`)
    meta.push(`<meta property="og:url" content="${escapeHtml(url)}">`)
    meta.push(`<meta name="article:modified_time" content="${AS_OF}">`)
  }

  return {
    title,
    html:
      meta.join('\n') +
      '\n' +
      extra.join('\n') +
      ld.map((json) => `<script type="application/ld+json">${json.replace(/</g, '\\u003c')}</script>`).join('\n'),
  }
}
