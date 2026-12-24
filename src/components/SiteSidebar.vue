<script setup>
import { useRoute } from 'vue-router'
import { AS_OF, COMMIT, REPO, SIDEBAR } from '../site.js'

defineProps({ open: Boolean })
const route = useRoute()
</script>

<template>
  <aside class="sidebar" :class="{ open }" aria-label="站内目录">
    <nav class="sidebar-nav">
      <section v-for="group in SIDEBAR" :key="group.text" class="sidebar-group">
        <h2 class="sidebar-heading">{{ group.text }}</h2>
        <ul class="sidebar-list">
          <li v-for="item in group.items" :key="item.link">
            <a
              class="sidebar-link"
              :href="item.link"
              :aria-current="route.path === item.link ? 'page' : undefined"
            >
              {{ item.text }}
            </a>
          </li>
        </ul>
      </section>
    </nav>
    <p class="sidebar-foot">
      非官方站点<br />
      信息截止 {{ AS_OF }}
      <a :href="`${REPO}/tree/${COMMIT}`" target="_blank" rel="noopener noreferrer">来源</a>
    </p>
  </aside>
</template>
