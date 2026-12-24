---
layout: home
description: '非官方中文指南：Rattle 是什么、哪些说法是真的、和 Rust / Verus / Kani / Lean 4 怎么选、怎么安装，以及官方指南的中文翻译。'

hero:
  name: Rattle 中文指南
  text: 看懂 Anthropic 的形式化验证编程语言
  tagline: 类 Rust 的语法，把正确性证明一路做到 x86 机器码。本站是非官方的中文解读、对比和上手指南，每条说法都标明出处。
  actions:
    - theme: brand
      text: 5 分钟看懂
      link: /intro
    - theme: alt
      text: 我的机器能跑吗
      link: /install/checker
    - theme: alt
      text: 官方仓库
      link: https://github.com/anthropics/rattle

features:
  - title: 只想看懂
    details: 它是什么，为什么 Anthropic 要做，跟我有什么关系。不需要形式化验证的背景。
    link: /intro
    linkText: 开始阅读
  - title: Rust 开发者
    details: 哪里一样，哪里不一样：线性类型、运算需要证明、panic 直接 abort。
    link: /rust-diff
    linkText: 看差异速查
  - title: 要做技术选型
    details: Rattle、Rust + Verus / Kani、Lean 4 各自能保证什么，今天该怎么选。
    link: /compare
    linkText: 看对比
  - title: 想上手试试
    details: 先看机器能不能跑，再按步骤构建。也讲怎么让 AI 助手帮你写证明。
    link: /install/
    linkText: 看安装教程
---

## 它现在是什么状态

<AsOf />

- **研究预览版。** 官方的说明是不做维护，也不接受贡献。
- **没有做安全审计。** 官方要求不要用于部署，也不要用它验证不可信的代码。
- **只支持 x86-64 Linux。** 需要 AVX2 指令集，不依赖 glibc。
- **没有安装包。** 只能从源码构建，要 4 到 6 小时和 32 GiB 内存。先[确认你的机器能不能跑](/install/checker)。

## 一段代码看懂它长什么样

```rust
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

`ensures` 这一行是契约，规定返回值必须等于 `x`、`y` 里较大的那个。编译器会把它变成一个必须通过的证明，而不是留到运行时再检查。`#[total]` 表示这个函数不会 panic，而且一定会结束。

这段代码取自[官方指南](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md)。完整的讲解见[5 分钟看懂 Rattle](/intro)。

## 官方资源

本站是解读，不是权威来源。下面这些才是。

- [仓库主页](https://github.com/anthropics/rattle)
- [Rattle 子项目说明](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md)：构建方法和目录结构
- [官方指南](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md)：[中文翻译在这里](/guide/)
- [AnTT 入门](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/antt/docs/primer.md)：写契约和证明用的证明助手
- [威胁模型](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/THREAT_MODEL.md)：哪些是被信任的，已知的漏洞有哪些
- Agent Skill：[rattle](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/skills/rattle) 和 [antt](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/skills/antt)，用法见[让 AI 助手帮你写证明](/install/ai-assist)

## 你在找别的 Rattle 吗

- **R 的数据挖掘图形界面**：Togaware 的 [Rattle](https://togaware.com/projects/rattle/index.html)，和本站讨论的语言没有关系。
- **英文单词**：rattle 是"发出咔哒声""咯咯作响"的意思，也有"使慌乱"的意思。
- 本站只讨论 Anthropic 在 2026 年 12 月开源的那门编程语言。

## 最常见的几个问题

- [能用在工作项目里吗？](/faq#能用在工作项目里吗) 不能，官方明确说不适用于生产。
- [Windows 或 macOS 能跑吗？](/faq#windows-或-macos-能跑吗) 官方只支持 x86-64 Linux。
- [它真的比 Rust 快吗？](/faq#它真的比-rust-快吗) 原话是"目标是 debug 构建比 Rust 快 10 倍"，说的是编译速度，而且是目标。
- [必须用 Claude 吗？](/faq#必须用-claude-吗) 不必须。工具链靠 Cargo 和 Bazel 构建，AI 辅助是可选项。

更多见[常见问题](/faq)。
