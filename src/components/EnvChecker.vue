<script setup>
import { computed, reactive } from 'vue'
import { judge } from './envCheck.js'

const form = reactive({ os: '', avx2: '', ram: '', disk: '' })

const OS_OPTIONS = [
  { value: 'linux-x86', label: 'Linux（Intel / AMD）' },
  { value: 'windows', label: 'Windows' },
  { value: 'mac-intel', label: 'macOS（Intel 芯片）' },
  { value: 'mac-apple', label: 'macOS（Apple 芯片）' },
  { value: 'other', label: '其他，比如 ARM Linux' },
]
const AVX2_OPTIONS = [
  { value: 'yes', label: '支持' },
  { value: 'no', label: '不支持' },
  { value: 'unknown', label: '不知道' },
]
const RAM_OPTIONS = [
  { value: 'lt16', label: '不到 16 GiB' },
  { value: '16-32', label: '16 到 32 GiB' },
  { value: 'ge32', label: '32 GiB 及以上' },
]
const DISK_OPTIONS = [
  { value: 'lt10', label: '不到 10 GB' },
  { value: '10-100', label: '10 到 100 GB' },
  { value: 'ge100', label: '100 GB 及以上' },
]

const questions = [
  { key: 'os', title: '1. 你的操作系统和芯片', options: OS_OPTIONS },
  { key: 'avx2', title: '2. CPU 支不支持 AVX2', options: AVX2_OPTIONS },
  { key: 'ram', title: '3. 内存有多大', options: RAM_OPTIONS },
  { key: 'disk', title: '4. 能用的磁盘空间', options: DISK_OPTIONS },
]

const verdict = computed(() => judge(form))

function reset() {
  form.os = ''
  form.avx2 = ''
  form.ram = ''
  form.disk = ''
}
</script>

<template>
  <div class="env-checker">
    <div class="env-questions">
      <fieldset v-for="q in questions" :key="q.key" class="env-question">
        <legend class="env-question-title">{{ q.title }}</legend>
        <div class="env-options">
          <button
            v-for="o in q.options"
            :key="o.value"
            type="button"
            class="env-option"
            :class="{ active: form[q.key] === o.value }"
            :aria-pressed="form[q.key] === o.value"
            @click="form[q.key] = o.value"
          >
            {{ o.label }}
          </button>
        </div>
        <p v-if="q.key === 'avx2' && form.avx2 === 'unknown'" class="env-hint">
          在 Linux 或 WSL 里运行下面的命令，有输出就说明支持：
          <code>grep -o avx2 /proc/cpuinfo | head -1</code>
        </p>
      </fieldset>
    </div>

    <div class="env-verdict" :class="verdict ? `env-verdict-${verdict.level}` : 'env-verdict-pending'" aria-live="polite">
      <template v-if="verdict">
        <p class="env-verdict-title">{{ verdict.title }}</p>
        <ul class="env-verdict-list">
          <li v-for="(line, i) in verdict.lines" :key="i">{{ line }}</li>
        </ul>
        <button type="button" class="env-reset" @click="reset">重新选择</button>
      </template>
      <p v-else class="env-pending-text">回答完上面四个问题，这里会给出结论。</p>
    </div>
  </div>
</template>
