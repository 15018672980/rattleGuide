// 站点名称、官方来源和导航结构集中在这里，改名或调整栏目时只改这一处。
// 这个文件是纯数据，构建脚本和浏览器端代码都会引用，不要引入 Vue。

export const SITE_NAME = 'Rattle 中文指南'
export const SITE_DESC =
  '非官方中文指南：Rattle 是什么、哪些说法是真的、和 Rust / Verus / Kani / Lean 4 怎么选、怎么安装，以及官方指南的中文翻译。'

export const REPO = 'https://github.com/anthropics/rattle'
/** 站内引用的官方文档都固定到这个提交，避免仓库更新后引用对不上。 */
export const COMMIT = '3237c1496bb7566637d2bacf51c67d8c984d4e56'
/** 全站信息的核对日期。 */
export const AS_OF = '2026-12-21'

/**
 * 站点的公开地址，用于 canonical、Open Graph 和 sitemap。
 * 部署前用环境变量 SITE_ORIGIN 设置，例如 https://rattleguide.cn（结尾不带斜杠）。
 * 没有设置时不输出这些字段，避免把错误的域名写进页面。
 *
 * 这个文件在 Node（构建脚本、预渲染）和浏览器里都会运行，所以不能直接用 process：
 * 浏览器里没有 process，直接访问会抛错，整个应用都启动不了。
 */
const env = (globalThis.process && globalThis.process.env) || {}
export const SITE_ORIGIN = (env.SITE_ORIGIN || '').replace(/\/+$/, '')

/** 顶部导航。 */
export const NAV = [
  { text: '认识 Rattle', link: '/intro/' },
  { text: '说法核对', link: '/claims/' },
  { text: '对比', link: '/compare/' },
  { text: '上手', link: '/install/' },
  { text: '中文指南', link: '/guide/' },
  { text: 'FAQ', link: '/faq/' },
]

/** 侧边栏。顺序同时决定每页底部「上一篇 / 下一篇」。 */
export const SIDEBAR = [
  {
    text: '认识 Rattle',
    items: [
      { text: '5 分钟看懂 Rattle', link: '/intro/' },
      { text: '说法核对：哪些是真的', link: '/claims/' },
      { text: '对比：Rust / Verus / Kani / Lean 4', link: '/compare/' },
      { text: '常见问题', link: '/faq/' },
    ],
  },
  {
    text: '上手',
    items: [
      { text: '我的机器能跑吗', link: '/install/checker/' },
      { text: '安装教程', link: '/install/' },
      { text: '让 AI 助手帮你写证明', link: '/install/ai-assist/' },
    ],
  },
  {
    text: '中文指南（翻译）',
    items: [
      { text: '关于这份翻译', link: '/guide/' },
      { text: '起步：crate 与 Rust 方言', link: '/guide/setup/' },
      { text: '契约', link: '/guide/contracts/' },
      { text: '证明', link: '/guide/proofs/' },
      { text: '语言规则', link: '/guide/language/' },
    ],
  },
  {
    text: '参考',
    items: [
      { text: 'Rust 开发者速查', link: '/rust-diff/' },
      { text: '示例库', link: '/examples/' },
      { text: '关于本站', link: '/about/' },
    ],
  },
]

/** 侧边栏里所有页面的顺序，供上一篇 / 下一篇使用。 */
export const ORDER = SIDEBAR.flatMap((g) => g.items.map((i) => i.link))
