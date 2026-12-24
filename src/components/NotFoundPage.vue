<script setup>
import { watchEffect } from 'vue'
import { SITE_NAME } from '../site.js'

watchEffect(() => {
  if (typeof document === 'undefined') return
  document.title = `页面不存在 | ${SITE_NAME}`
})
</script>

<template>
  <div class="not-found">
    <p class="not-found-code">404</p>
    <h1 class="not-found-title">页面不存在</h1>
    <p class="not-found-text">地址可能输错了，或者这个页面已经移动。</p>
    <div class="not-found-actions">
      <a class="button button-brand" href="/">回到首页</a>
      <a class="button button-ghost" href="/intro/">5 分钟看懂 Rattle</a>
    </div>
  </div>
</template>
