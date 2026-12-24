<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import SiteHeader from './SiteHeader.vue'
import SiteSidebar from './SiteSidebar.vue'

const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)

const isHome = computed(() => route.path === '/' || route.name === 'not-found')

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

// 站内链接走前端路由，不重新加载页面；外链和带修饰键的点击保持浏览器默认行为。
function onClick(e) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const a = e.target.closest?.('a')
  if (!a) return
  const href = a.getAttribute('href')
  if (!href?.startsWith('/') || a.target === '_blank' || a.hasAttribute('download')) return
  if (href === route.fullPath) return
  e.preventDefault()
  router.push(href)
}
</script>

<template>
  <div class="site" @click="onClick">
    <a class="skip-link" href="#main">跳到正文</a>
    <SiteHeader :menu-open="menuOpen" @toggle-menu="menuOpen = !menuOpen" />
    <div class="layout" :class="{ 'layout-wide': isHome }">
      <SiteSidebar v-if="!isHome" :open="menuOpen" />
      <main id="main" class="main">
        <router-view />
      </main>
    </div>
    <!-- 手机端目录打开时盖住正文，点击即可关闭 -->
    <button
      v-if="menuOpen && !isHome"
      class="drawer-backdrop"
      type="button"
      aria-label="关闭目录"
      @click="menuOpen = false"
    />
  </div>
</template>
