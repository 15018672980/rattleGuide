---
title: 关于这份翻译
description: '官方 Rattle 指南（GUIDE.md）的中文翻译说明：翻译了哪些内容、术语和记号怎么对照、许可信息，以及有出入时以英文原文为准。'
---

<AsOf />

# 关于这份翻译

这一部分是官方 [GUIDE.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md) 的中文翻译，分四页：

1. [起步：crate 与 Rust 方言](/guide/setup)
2. [契约](/guide/contracts)
3. [证明](/guide/proofs)
4. [语言规则](/guide/language)

## 请注意

- **这是节选翻译。** 主要章节和全部代码示例都保留了，省略的是指向仓库内部文件的次要链接和个别细节。
- **有出入时以英文原文为准。** 翻译难免有偏差，尤其是规则类的描述。
- **原文有自己的参考文档。** 更细的规则和边界情况在 [REFERENCE.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/REFERENCE.md)，本站没有翻译。

## 许可

原文以 Apache License 2.0 发布，版权归 Anthropic PBC。这份翻译同样按 Apache 2.0 提供。

## 术语对照

原文里的这些词，翻译里有的保留英文，有的译成中文：

| 原文 | 本站用法 |
| --- | --- |
| contract | 契约 |
| `requires` / `ensures` | 保留英文 |
| proof obligation | 证明义务 |
| goal | 目标，指编译器留给你证明的一条事实 |
| ghost | 保留英文，指只存在于证明中的东西 |
| tactic | 保留英文，指自动搜索证明的工具 |
| invariant | 不变式 |
| model | 模型 |
| measure | 度量 |
| borrow checker | 借用检查器 |
| MIR | 保留英文，编译器的中间表示 |
| crate | 保留英文 |
| trusted | 被信任的 |
| abort | 中止 |

## 记号

契约和证明里用的是数学记号，原文如此：

| 记号 | 含义 |
| --- | --- |
| `≡` | 等于 |
| `≢` | 不等于 |
| `×` | 与 |
| `⊎` | 或 |
| `→` | 蕴含 |
| `ℕ` | 自然数 |
| `ℤ` | 整数 |
| `x.old` / `x.new` / `x.now` | 可变引用在调用前、借用结束时、当前指向的值 |

## 官方指南的开场白

> 会 Rust 的话，Rattle 应该让你觉得眼熟。每个值只有一个所有者，可以用 `&` 把它借给多个读者，或者用 `&mut` 借给一个写者。语言里有结构体、枚举、模式匹配、泛型、trait、闭包和 `async`。
>
> 主要的区别是：凡是类型系统说明不了代码安全的地方，Rattle 都要你给出证明。然后你可以用同一套机制去证明你的代码是正确的。契约和证明用 AnTT 写，它是一个类似 Agda 或 Lean 的证明助手。我们在讲述的过程中解释它的语法。
