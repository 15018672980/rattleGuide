# Rattle 中文指南




[Rattle 中文指南页面](https://15018672980.github.io/rattleGuide/)

关于 Rattle（Anthropic 开源的形式化验证编程语言）的非官方中文指南。

前端是手写的 **Vue 3 + Vue Router + Vite** 工程，没有使用文档站框架。内容写在 `docs/` 下的 Markdown 里，构建时转成页面并**预渲染成完整的静态 HTML**，所以每个页面都能被搜索引擎直接抓取，不依赖脚本执行。

## 命令

```sh
npm install
npm run dev       # 开发服务器，修改 Markdown 后自动刷新
npm run build     # 构建到 dist/client
npm run preview   # 在 http://localhost:4173 预览构建产物
```

`dist/client` 可以部署到任何静态托管。页面地址以斜杠结尾（如 `/install/`），部署平台需要支持目录形式的地址；多数静态托管默认如此。

## 设置域名

规范链接、`og:url` 和 `sitemap.xml` 需要知道站点的正式地址。构建时通过环境变量设置，结尾不带斜杠：

```sh
SITE_ORIGIN=https://你的域名 npm run build
```

不设置时这些字段不会输出，`robots.txt` 里也不会有站点地图地址。上线时务必带上，否则每个页面都缺少规范链接。

## 目录结构

| 路径 | 内容 |
| --- | --- |
| `docs/` | 全部内容，Markdown。每个页面的 frontmatter 里有 `title` 和 `description` |
| `src/site.js` | 站点名称、官方仓库地址、顶部导航、侧边栏顺序 |
| `src/app.js` | 路由表。新增页面后要在这里加一行 |
| `src/components/` | 页面和功能组件：布局、顶栏、侧边栏、搜索、文章页、首页、404、环境自检 |
| `src/styles.css` | 全站样式，支持深色模式和手机端 |
| `src/entry-server.js`、`src/head.js` | 预渲染和每页的 `<head>` 内容 |
| `build/content.js` | Markdown 构建管线：代码高亮、提示框、代码标签页、标题锚点、搜索文本 |
| `vite.config.js` | 把 Markdown 作为虚拟模块提供给应用 |
| `scripts/build.mjs` | 构建：打包、预渲染、生成 `robots.txt` 和 `sitemap.xml` |
| `scripts/preview.mjs` | 本地静态预览服务器 |

## 新增一个页面

1. 在 `docs/` 下新建 Markdown，frontmatter 写 `title` 和 `description`。描述会用在搜索结果里，建议 50 到 160 个字符。
2. 在 `src/app.js` 的路由表里加一行，路径以斜杠结尾。
3. 想让它出现在侧边栏和上一篇 / 下一篇里，在 `src/site.js` 的 `SIDEBAR` 里加一项。不在侧边栏里的页面没有上下篇。

## 构建会检查什么

预渲染阶段只要出现渲染警告、页面缺少标题或描述、或者 HTML 里缺少正文和导航，构建就会失败。这是有意为之：残缺的页面被搜索引擎收录，比没有页面更糟。

## Markdown 里可以用的写法

- 提示框：`::: tip 标题`、`::: warning`、`::: danger`，以 `:::` 结束。
- 代码标签页：用 `::: code-group` 包住多个代码块，代码块语言后面用方括号写标签，例如 ` ```rust [src/main.rt] `。
- 组件：单独一行写 `<AsOf />`（信息截止标注）或 `<EnvChecker />`（环境自检）。

## 跟进官方更新

站内指向官方文档的链接固定在 `src/site.js` 的 `COMMIT` 上。更新时修改 `COMMIT` 和 `AS_OF`，再全站搜索旧的提交短哈希 `3237c149` 替换页面里手写的链接。
