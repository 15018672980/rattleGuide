<script setup>
import { AS_OF, COMMIT, REPO } from '../site.js'
</script>

<template>
  <p class="as-of">
    信息截止 {{ AS_OF }}，对应官方仓库提交
    <a :href="`${REPO}/tree/${COMMIT}`" target="_blank" rel="noopener noreferrer">{{ COMMIT.slice(0, 7) }}</a>
    。
  </p>
</template>
