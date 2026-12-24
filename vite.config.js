import path from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { loadSite, pageModule, summarize } from './build/content.js'
import { SITE_NAME } from './src/site.js'

const DOCS = path.join(process.cwd(), 'docs')
const PREFIX = 'virtual:rattle:'
const IDS = {
  manifest: `${PREFIX}manifest`,
  search: `${PREFIX}search`,
}

/**
 * 内容插件：把 docs/ 下的 Markdown 作为虚拟模块提供给应用。
 * 每个页面对应一个虚拟模块，按路由懒加载；开发时修改 Markdown 会自动重新加载。
 */
function contentPlugin() {
  let sitePromise = null
  const site = () => (sitePromise ??= loadSite())
  const isOurs = (id) => id.startsWith(PREFIX)

  return {
    name: 'rattle-content',
    enforce: 'pre',

    resolveId(id) {
      return isOurs(id) ? '\0' + id : null
    },

    async load(id) {
      if (!id.startsWith('\0' + PREFIX)) return null
      const name = id.slice(1)
      const pages = await site()

      if (name === IDS.manifest) {
        return `export const manifest = ${JSON.stringify(summarize(pages))}`
      }
      if (name === IDS.search) {
        const index = Object.values(pages).map((p) => ({
          route: p.route,
          // 首页用的是首页布局，没有 title 字段
          title: p.meta.title || SITE_NAME,
          text: p.text,
          headings: p.headings.map((h) => h.text),
        }))
        return `export const searchIndex = ${JSON.stringify(index)}`
      }
      if (name.startsWith(`${PREFIX}page/`)) {
        const page = Object.values(pages).find((p) => p.id === name.slice((PREFIX + 'page/').length))
        if (!page) throw new Error(`no page for ${name}`)
        return pageModule(page, page.meta.layout === 'home' ? 'home' : 'article')
      }
      return null
    },

    configureServer(server) {
      server.watcher.add(DOCS)
      server.watcher.on('change', (file) => {
        if (!file.endsWith('.md')) return
        sitePromise = null
        for (const mod of server.moduleGraph.idToModuleMap.values()) {
          if (mod.id?.startsWith('\0' + PREFIX)) server.moduleGraph.invalidateModule(mod)
        }
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}

// 部署在子路径下时（比如 GitHub Pages 的 /rattleGuide/），用环境变量 BASE 指定；
// 本地开发和部署到独立域名时保持默认的根路径。
const base = (process.env.BASE || '/').replace(/([^/])$/, '$1/')

export default defineConfig({
  base,
  plugins: [vue(), contentPlugin()],
})
