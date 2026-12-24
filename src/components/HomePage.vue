<script setup>
import { computed, watchEffect } from 'vue'
import AsOf from './AsOf.vue'
import EnvChecker from './EnvChecker.vue'
import { AS_OF, SITE_DESC, SITE_NAME } from '../site.js'

const props = defineProps({
  meta: { type: Object, required: true },
  pageMeta: { type: Object, required: true },
  blocks: { type: Array, required: true },
})

// 浏览器端切回首页时恢复站点标题和描述。预渲染的 HTML 里已经是同样的内容。
watchEffect(() => {
  if (typeof document === 'undefined') return
  document.title = SITE_NAME
  document.querySelector('meta[name="description"]')?.setAttribute('content', SITE_DESC)
})

const components = { AsOf, EnvChecker }
const hero = computed(() => props.meta.hero || {})
const features = computed(() => props.meta.features || [])
const isExternal = (link) => /^https?:\/\//.test(link)
</script>

<template>
  <div class="home">
    <section class="hero">
      <p class="hero-badge">非官方 · 中文 · 信息截止 {{ AS_OF }}</p>
      <h1 class="hero-title">
        <span class="hero-name">{{ hero.name }}</span>
        <span class="hero-text">{{ hero.text }}</span>
      </h1>
      <p class="hero-tagline">{{ hero.tagline }}</p>
      <div class="hero-actions">
        <a
          v-for="action in hero.actions"
          :key="action.link"
          class="button"
          :class="action.theme === 'brand' ? 'button-brand' : 'button-ghost'"
          :href="action.link"
          :target="isExternal(action.link) ? '_blank' : undefined"
          :rel="isExternal(action.link) ? 'noopener noreferrer' : undefined"
        >
          {{ action.text }}
        </a>
      </div>
    </section>

    <section v-if="features.length" class="features" aria-label="按身份进入">
      <a v-for="card in features" :key="card.link" class="feature-card" :href="card.link">
        <h2 class="feature-title">{{ card.title }}</h2>
        <p class="feature-details">{{ card.details }}</p>
        <span class="feature-more">{{ card.linkText || '阅读' }} →</span>
      </a>
    </section>

    <section class="home-body article-body">
      <template v-for="(block, i) in blocks" :key="i">
        <div v-if="block.type === 'html'" v-html="block.html" />
        <component :is="components[block.name]" v-else />
      </template>
    </section>
  </div>
</template>
