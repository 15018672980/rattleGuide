<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'
import AsOf from './AsOf.vue'
import EnvChecker from './EnvChecker.vue'
import { SITE_NAME } from '../site.js'

const props = defineProps({
  pageMeta: { type: Object, required: true },
  blocks: { type: Array, required: true },
})

const title = computed(() => props.pageMeta.title || SITE_NAME)

// 浏览器端切换页面时更新标题和描述。预渲染的 HTML 里已经写好了同样的内容。
watchEffect(() => {
  if (typeof document === 'undefined') return
  document.title = `${title.value} | ${SITE_NAME}`
  document.querySelector('meta[name="description"]')?.setAttribute('content', props.pageMeta.description || '')
})

const components = { AsOf, EnvChecker }

const toc = computed(() => props.pageMeta.headings || [])
const activeId = ref('')
let observer

onMounted(() => {
  // 目录高亮：观察各级标题，高亮当前阅读位置上方最近的一个
  const headings = toc.value
    .map((h) => document.getElementById(h.id))
    .filter(Boolean)
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) activeId.value = entry.target.id
      }
    },
    { rootMargin: '-80px 0px -70% 0px' },
  )
  headings.forEach((h) => observer.observe(h))

  // 代码组的标签页
  for (const group of document.querySelectorAll('.code-group')) {
    const tabs = [...group.querySelectorAll('.code-group-tab')]
    const panels = [...group.querySelectorAll('.code-group-panel')]
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t, k) => t.setAttribute('aria-selected', String(k === i)))
        panels.forEach((p, k) => p.toggleAttribute('data-active', k === i))
      })
      if (i === 0) tab.setAttribute('aria-selected', 'true')
      if (i === 0) panels[i].setAttribute('data-active', '')
    })
  }

  // 代码块右上角的复制按钮
  for (const block of document.querySelectorAll('.code-block')) {
    const pre = block.querySelector('pre')
    if (!pre) continue
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'copy-button'
    button.textContent = '复制'
    button.setAttribute('aria-label', '复制代码')
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent)
        button.textContent = '已复制'
      } catch {
        button.textContent = '复制失败'
      }
      setTimeout(() => (button.textContent = '复制'), 1500)
    })
    block.appendChild(button)
  }
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="article-layout">
    <article class="article">
      <div class="article-body">
        <template v-for="(block, i) in blocks" :key="i">
          <div v-if="block.type === 'html'" v-html="block.html" />
          <component :is="components[block.name]" v-else />
        </template>
      </div>

      <nav v-if="pageMeta.prev || pageMeta.next" class="pager" aria-label="上一篇和下一篇">
        <a v-if="pageMeta.prev" class="pager-link pager-prev" :href="pageMeta.prev.route">
          <span class="pager-label">上一篇</span>
          <span class="pager-title">{{ pageMeta.prev.title }}</span>
        </a>
        <span v-else class="pager-link pager-placeholder" />
        <a v-if="pageMeta.next" class="pager-link pager-next" :href="pageMeta.next.route">
          <span class="pager-label">下一篇</span>
          <span class="pager-title">{{ pageMeta.next.title }}</span>
        </a>
      </nav>
    </article>

    <aside v-if="toc.length" class="toc" aria-label="本页目录">
      <h2 class="toc-heading">本页目录</h2>
      <ul class="toc-list">
        <li v-for="h in toc" :key="h.id" :class="`toc-level-${h.level}`">
          <a :href="`#${h.id}`" :class="{ active: h.id === activeId }">{{ h.text }}</a>
        </li>
      </ul>
    </aside>
  </div>
</template>
