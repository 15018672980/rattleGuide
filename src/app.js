import { createApp as createVueApp } from 'vue'
import {
  createMemoryHistory,
  createRouter,
  createWebHistory,
} from 'vue-router'
import App from './components/App.vue'

const routes = [
  { path: '/', component: () => import('virtual:rattle:page/index') },
  { path: '/intro/', component: () => import('virtual:rattle:page/intro') },
  { path: '/claims/', component: () => import('virtual:rattle:page/claims') },
  { path: '/compare/', component: () => import('virtual:rattle:page/compare') },
  { path: '/faq/', component: () => import('virtual:rattle:page/faq') },
  { path: '/rust-diff/', component: () => import('virtual:rattle:page/rust-diff') },
  { path: '/examples/', component: () => import('virtual:rattle:page/examples') },
  { path: '/about/', component: () => import('virtual:rattle:page/about') },
  { path: '/install/', component: () => import('virtual:rattle:page/install/index') },
  { path: '/install/checker/', component: () => import('virtual:rattle:page/install/checker') },
  { path: '/install/ai-assist/', component: () => import('virtual:rattle:page/install/ai-assist') },
  { path: '/guide/', component: () => import('virtual:rattle:page/guide/index') },
  { path: '/guide/setup/', component: () => import('virtual:rattle:page/guide/setup') },
  { path: '/guide/contracts/', component: () => import('virtual:rattle:page/guide/contracts') },
  { path: '/guide/proofs/', component: () => import('virtual:rattle:page/guide/proofs') },
  { path: '/guide/language/', component: () => import('virtual:rattle:page/guide/language') },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('./components/NotFoundPage.vue'),
  },
]

/** 创建应用。服务端渲染传入内存历史，浏览器传入真实历史。 */
export function createApp(history) {
  const app = createVueApp(App)
  const router = createRouter({
    history,
    routes,
    scrollBehavior(to, from, saved) {
      if (saved) return saved
      if (to.hash) return { el: to.hash, top: 80 }
      if (to.path !== from.path) return { top: 0 }
    },
  })
  app.use(router)
  return { app, router }
}
