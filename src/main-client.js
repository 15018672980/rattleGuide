import { createWebHistory } from 'vue-router'
import { createApp } from './app.js'
import './styles.css'

// BASE_URL 是 Vite 的 base 配置：部署在子路径时（如 GitHub Pages）自动带上前缀。
const { app, router } = createApp(createWebHistory(import.meta.env.BASE_URL))

// 等路由解析完再挂载，保证水合时页面组件已经加载好。
router.isReady().then(() => {
  // 构建产物的页面里已经有预渲染好的 HTML，用水合接管；
  // 开发模式下容器是空的，必须正常渲染，否则页面一片空白。
  const root = document.getElementById('app')
  const hydrate = !!root && root.innerHTML.trim().length > 0
  app.mount(root, hydrate)
})
