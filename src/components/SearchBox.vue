<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { searchIndex } from 'virtual:rattle:search'

const router = useRouter()
const query = ref('')
const active = ref(0)
const focused = ref(false)
const input = ref(null)

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** 生成一段带高亮的摘要。返回 HTML 字符串，内容来自站点自己的 Markdown，不含用户输入。 */
function snippet(text, term) {
  const match = new RegExp(escapeRegExp(term), 'i').exec(text)
  if (!match) return ''
  const at = match.index
  const start = Math.max(0, at - 36)
  const raw = text.slice(start, at + term.length + 54).replace(/[<>&]/g, ' ')
  const html = raw.replace(new RegExp(escapeRegExp(term), 'gi'), (m) => `<mark>${m}</mark>`)
  return (start > 0 ? '…' : '') + html
}

const results = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return []
  // 中文按空格、逗号分词；英文支持前半截匹配
  const terms = q.split(/[\s,，、;；]+/).filter(Boolean)
  const out = []
  for (const page of searchIndex) {
    const title = page.title.toLowerCase()
    const body = page.text
    const lower = body.toLowerCase()
    let score = 0
    let first = null
    for (const term of terms) {
      if (title.includes(term)) score += 10
      if (page.headings.some((h) => h.toLowerCase().includes(term))) score += 5
      let count = 0
      let at = lower.indexOf(term)
      while (at !== -1 && count < 6) {
        if (first === null) first = term
        count++
        at = lower.indexOf(term, at + term.length)
      }
      score += count * 2
    }
    if (score > 0) out.push({ page, score, snippet: first ? snippet(body, first) : '' })
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 8)
})

// 结果变化后回到第一项
watch(results, () => {
  active.value = 0
})

const open = computed(() => focused.value && results.value.length > 0)

function go(r) {
  focused.value = false
  query.value = ''
  router.push(r.page.route)
}

function onKey(e) {
  if (open.value) {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      active.value = (active.value + 1) % results.value.length
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      active.value = (active.value - 1 + results.value.length) % results.value.length
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const r = results.value[active.value]
      if (r) go(r)
    } else if (e.key === 'Escape') {
      focused.value = false
      input.value?.blur()
    }
    return
  }
  // 在页面任意位置按 / 聚焦搜索
  if (e.key === '/' && !/^(input|textarea|select)$/i.test(e.target.tagName)) {
    e.preventDefault()
    input.value?.focus()
  }
}

// 点击搜索框外部时关闭结果
function onDocClick(e) {
  if (!e.target.closest?.('.search')) focused.value = false
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  document.addEventListener('click', onDocClick)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.removeEventListener('click', onDocClick)
})
</script>

<template>
  <div class="search">
    <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8" />
      <path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
    </svg>
    <input
      ref="input"
      v-model="query"
      class="search-input"
      type="search"
      role="combobox"
      :aria-expanded="open"
      aria-controls="search-results"
      aria-autocomplete="list"
      placeholder="搜索（按 / 聚焦）"
      aria-label="搜索本站"
      @focus="focused = true"
      @input="active = 0"
    />
    <div v-if="open" id="search-results" class="search-results" role="listbox">
      <a
        v-for="(r, i) in results"
        :key="r.page.route"
        class="search-result"
        :class="{ active: i === active }"
        :href="r.page.route"
        role="option"
        :aria-selected="i === active"
        @mouseenter="active = i"
        @click.prevent="go(r)"
      >
        <span class="search-result-title">{{ r.page.title }}</span>
        <span v-if="r.snippet" class="search-result-snippet" v-html="r.snippet" />
      </a>
    </div>
  </div>
</template>
