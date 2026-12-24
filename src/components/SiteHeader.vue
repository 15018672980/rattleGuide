<script setup>
import { useRoute } from 'vue-router'
import SearchBox from './SearchBox.vue'
import { NAV, SITE_NAME } from '../site.js'

defineProps({ menuOpen: Boolean })
defineEmits(['toggle-menu'])

const route = useRoute()

function toggleTheme() {
  const root = document.documentElement
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
  root.dataset.theme = next
  try {
    localStorage.setItem('theme', next)
  } catch {
    // 隐私模式下可能无法写入，不影响本次切换
  }
}
</script>

<template>
  <header class="site-header">
    <div class="site-header-inner">
      <a class="brand" href="/" aria-label="Rattle 中文指南首页">
        <svg class="brand-mark" viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="2.5" />
          <circle cx="16" cy="16" r="4" fill="currentColor" />
          <path d="M16 3v6M16 23v6M3 16h6M23 16h6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" />
        </svg>
        <span class="brand-name">{{ SITE_NAME }}</span>
      </a>

      <SearchBox class="header-search" />

      <div class="header-actions">
        <button
          class="icon-button theme-toggle"
          type="button"
          aria-label="切换深色或浅色模式"
          title="切换深色或浅色模式"
          @click="toggleTheme"
        >
          <svg class="icon-sun" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2.5v2.5m0-20v2.5M20.5 12H23M1 12h2.5m13.9-6.4 1.8-1.8M4.8 19.2l1.8-1.8m10.8 0 1.8 1.8M4.8 4.8l1.8 1.8"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
          <svg class="icon-moon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linejoin="round"
            />
          </svg>
        </button>

        <button
          class="icon-button menu-toggle"
          type="button"
          :aria-expanded="menuOpen"
          aria-label="打开或关闭目录"
          @click="$emit('toggle-menu')"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </button>
      </div>
    </div>

    <nav class="site-nav" aria-label="主导航">
      <a
        v-for="item in NAV"
        :key="item.link"
        class="site-nav-link"
        :href="item.link"
        :aria-current="route.path.startsWith(item.link) ? 'page' : undefined"
      >
        {{ item.text }}
      </a>
    </nav>
  </header>
</template>
