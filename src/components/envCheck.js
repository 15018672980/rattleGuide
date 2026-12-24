// 环境自检的判断逻辑，和界面分开，方便单独测试。
// 依据全部来自官方 rattle/README 的「Getting started」和「Building from source」。
const CLOUD_TIP =
  '没有满足条件的机器，可以租一台至少 32 GiB 内存的 x86-64 Linux 云主机，按小时计费。'

/**
 * @param {{ os: string, avx2: string, ram: string, disk: string }} form
 * @returns {null | { level: 'ok' | 'warn' | 'bad', title: string, lines: string[] }}
 */
export function judge(form) {
  const { os, avx2, ram, disk } = form
  if (!os || !avx2 || !ram || !disk) return null

  if (os === 'mac-apple' || os === 'other' || avx2 === 'no') {
    const why =
      os === 'mac-apple' || os === 'other'
        ? 'Rattle 只支持 x86-64 Linux，官方没有给出其他平台的做法。'
        : '官方列出的硬件要求包含 AVX2。'
    return { level: 'bad', title: '这台机器跑不了', lines: [why, CLOUD_TIP] }
  }

  const lines = []
  let level = 'ok'
  let title = '可以构建'

  if (os === 'windows' || os === 'mac-intel') {
    level = 'warn'
    title = '没有官方做法，可以试但不保证'
    lines.push(
      os === 'windows'
        ? '可以在 WSL2 里按 Linux 流程走。'
        : '可以在 x86-64 Linux 虚拟机里按 Linux 流程走。',
    )
    lines.push('官方 README 只写了 x86-64 Linux，本站没有验证过这条路是否走得通。')
    if (os === 'windows') {
      lines.push('仓库里有 Windows 无法检出的路径名（issue #49、#1459），请到 Linux 环境里再 clone。')
    }
  }

  if (avx2 === 'unknown') {
    if (level === 'ok') {
      level = 'warn'
      title = '还差一步确认 CPU'
    }
    lines.unshift('先用左侧的命令确认 CPU 是否支持 AVX2。')
  }

  if (ram === 'lt16' || ram === '16-32') {
    const why =
      ram === 'lt16'
        ? '官方要求 16 GiB 内存，从源码构建编译器需要 32 GiB，这台机器两条都不满足。'
        : '官方只提供源码构建，引导编译器需要 32 GiB 内存，16 到 32 GiB 不够。'
    return { level: 'bad', title: '内存不够', lines: [why, CLOUD_TIP] }
  }

  if (disk === 'lt10') {
    return { level: 'bad', title: '磁盘不够', lines: ['官方要求约 10 GB 磁盘空间。'] }
  }

  if (level === 'ok') {
    lines.push('构建要 4 到 6 小时（12 核机器），中间可能一个多小时没有输出，这是正常的。')
    if (disk !== 'ge100') {
      lines.push('跑完整测试需要 100 GB 磁盘，只构建编译器的话现有空间够用。')
    }
  } else {
    lines.push(CLOUD_TIP)
  }

  return { level, title, lines }
}
