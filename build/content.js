// Markdown 构建管线：把 docs/ 下的 Markdown 转成页面数据。
// 只在构建和开发服务器里运行，不会打进浏览器端。
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import MarkdownIt from 'markdown-it'
import anchor from 'markdown-it-anchor'
import container from 'markdown-it-container'
import { createHighlighter } from 'shiki'
import { ORDER } from '../src/site.js'

const DOCS = path.join(process.cwd(), 'docs')

/** 标题到锚点 id 的规则。站内已有链接依赖这套规则，改动前要同步修改 Markdown。 */
export const slugify = (s) =>
  s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}\-]/gu, '')

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const stripTags = (html) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()

/** 解析代码块的语言行，形如 `rust [src/Lib.rt：代码和契约]`。 */
function parseInfo(info) {
  const m = /^([^\s[]*)\s*(?:\[(.*)\])?/.exec(info.trim())
  return { lang: (m?.[1] || '').toLowerCase(), label: m?.[2] || '' }
}

// 正文里出现的 Vue 组件标签。构建时按这些标签把 Markdown 切成「HTML 片段」和「组件」两种块。
const COMPONENT_TAGS = ['AsOf', 'EnvChecker']
const COMPONENT_RE = new RegExp(`^<(${COMPONENT_TAGS.join('|')})\\s*/>\\s*$`, 'gm')

const CALLOUTS = [
  { name: 'tip', title: '提示' },
  { name: 'warning', title: '注意' },
  { name: 'danger', title: '警告' },
]

export async function createRenderer() {
  const highlighter = await createHighlighter({
    themes: ['github-light', 'github-dark'],
    langs: ['rust', 'haskell', 'sh', 'toml'],
  })

  const renderFence = (info, code) => {
    const { lang, label } = parseInfo(info)
    const known = highlighter.getLoadedLanguages().includes(lang) ? lang : 'text'
    // 全部颜色输出成 CSS 变量（--shiki-light / --shiki-dark），由样式表按主题切换
    const highlighted = highlighter.codeToHtml(code.replace(/\n$/, ''), {
      lang: known,
      themes: { light: 'github-light', dark: 'github-dark' },
      defaultColor: false,
    })
    return `<div class="code-block"${label ? ` data-title="${escapeHtml(label)}"` : ''}>${highlighted}</div>`
  }

  const md = new MarkdownIt({ html: true })
  md.use(anchor, { slugify, permalink: false, level: [2, 3] })

  for (const { name, title } of CALLOUTS) {
    md.use(container, name, {
      render(tokens, idx) {
        const token = tokens[idx]
        if (token.nesting === 1) {
          // 冒号后面写了标题就用它，否则用默认标题
          const heading = token.info.trim() || title
          return `<aside class="callout callout-${name}">\n<p class="callout-title">${escapeHtml(heading)}</p>\n`
        }
        return '</aside>\n'
      },
    })
  }
  md.use(container, 'code-group')

  // 代码组：把一组代码块合并成带标签页的结构。
  md.core.ruler.after('block', 'code_group', (state) => {
    for (let i = 0; i < state.tokens.length; i++) {
      if (state.tokens[i].type !== 'container_code-group_open') continue
      let j = i + 1
      const panels = []
      while (j < state.tokens.length && state.tokens[j].type !== 'container_code-group_close') {
        const t = state.tokens[j]
        if (t.type === 'fence') {
          const { label } = parseInfo(t.info)
          panels.push({ label, html: renderFence(t.info, t.content) })
        }
        j++
      }
      const html =
        '<div class="code-group">\n<div class="code-group-tabs" role="tablist">\n' +
        panels
          .map((p, k) =>
            `<button type="button" role="tab" class="code-group-tab" aria-selected="${k === 0}" data-index="${k}">${escapeHtml(p.label || String(k + 1))}</button>`,
          )
          .join('\n') +
        '\n</div>\n' +
        panels
          .map((p, k) => `<div class="code-group-panel" role="tabpanel" data-index="${k}"${k === 0 ? ' data-active' : ''}>${p.html}</div>`)
          .join('\n') +
        '\n</div>\n'
      const block = new state.Token('html_block', '', 0)
      block.content = html
      block.block = true
      state.tokens.splice(i, j - i + 1, block)
    }
    return true
  })

  md.renderer.rules.fence = (tokens, idx) => renderFence(tokens[idx].info, tokens[idx].content)
  md.renderer.rules.table_open = () => '<div class="table-wrap">\n<table>\n'
  md.renderer.rules.table_close = () => '</table>\n</div>\n'

  // 外部链接在新标签页打开，并在预渲染的 HTML 里就带上，浏览器端不用再补
  const defaultLink = md.renderer.rules.link_open || ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))
  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const href = tokens[idx].attrGet('href') || ''
    if (/^https?:\/\//.test(href)) {
      tokens[idx].attrSet('target', '_blank')
      tokens[idx].attrSet('rel', 'noopener noreferrer')
    }
    return defaultLink(tokens, idx, options, env, self)
  }

  return md
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(p, out)
    else if (p.endsWith('.md')) out.push(p)
  }
  return out
}

/** 读取所有页面。返回以页面 id 为键的对象。 */
export async function loadSite() {
  const md = await createRenderer()
  const pages = {}

  for (const file of walk(DOCS)) {
    const id = path
      .relative(DOCS, file)
      .split(path.sep)
      .join('/')
      .replace(/\.md$/, '')
    const route = id === 'index' ? '/' : `/${id.replace(/\/?index$/, '')}/`

    const { data: meta, content } = matter(fs.readFileSync(file, 'utf8'))
    const blocks = []
    let cursor = 0
    for (const m of content.matchAll(COMPONENT_RE)) {
      const html = md.render(content.slice(cursor, m.index))
      if (html.trim()) blocks.push({ type: 'html', html })
      blocks.push({ type: 'component', name: m[1] })
      cursor = m.index + m[0].length
    }
    const tail = md.render(content.slice(cursor))
    if (tail.trim()) blocks.push({ type: 'html', html: tail })

    const full = blocks
      .filter((b) => b.type === 'html')
      .map((b) => b.html)
      .join('\n')
    const headings = [...full.matchAll(/<h([23]) id="([^"]+)"[^>]*>(.*?)<\/h\1>/g)].map((m) => ({
      level: Number(m[1]),
      id: m[2],
      text: stripTags(m[3]),
    }))

    pages[id] = {
      id,
      route,
      meta,
      blocks,
      headings,
      // 搜索用的纯文本
      text: stripTags(full),
      order: ORDER.indexOf(route),
    }
  }

  const ordered = Object.values(pages)
    .filter((p) => p.order >= 0)
    .sort((a, b) => a.order - b.order)
  ordered.forEach((p, i) => {
    p.prev = ordered[i - 1] || null
    p.next = ordered[i + 1] || null
  })

  return pages
}

/** 摘要：每个页面的路由、标题、描述和标题结构，浏览器端用它生成路由。 */
export function summarize(pages) {
  return Object.values(pages)
    .map((p) => ({
      id: p.id,
      route: p.route,
      title: p.meta.title || '',
      description: p.meta.description || '',
      headings: p.headings,
      prev: p.prev ? { route: p.prev.route, title: p.prev.meta.title } : null,
      next: p.next ? { route: p.next.route, title: p.next.meta.title } : null,
      home: p.meta.layout === 'home',
    }))
    .sort((a, b) => a.route.localeCompare(b.route))
}

/** 给页面生成虚拟模块的源码。 */
export function pageModule(page, type) {
  const meta = JSON.stringify(page.meta)
  const blocks = JSON.stringify(page.blocks)
  const pageMeta = JSON.stringify({
    title: page.meta.title || '',
    description: page.meta.description || '',
    headings: page.headings,
    route: page.route,
    prev: page.prev ? { route: page.prev.route, title: page.prev.meta.title } : null,
    next: page.next ? { route: page.next.route, title: page.next.meta.title } : null,
  })
  if (type === 'home') {
    return `import { h } from 'vue'
import HomePage from '/src/components/HomePage.vue'
export const meta = ${meta}
export const pageMeta = ${pageMeta}
export const blocks = ${blocks}
export default { name: 'HomePage', setup() { return () => h(HomePage, { meta, pageMeta, blocks }) } }
`
  }
  return `import { h } from 'vue'
import ArticlePage from '/src/components/ArticlePage.vue'
export const meta = ${meta}
export const pageMeta = ${pageMeta}
export const blocks = ${blocks}
export default { name: 'ArticlePage', setup() { return () => h(ArticlePage, { pageMeta, blocks }) } }
`
}
