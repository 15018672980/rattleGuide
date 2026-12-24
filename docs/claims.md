---
title: 说法核对：哪些是真的
description: '关于 Rattle 的 12 条常见说法逐条对照官方原文：比 Rust 快 10 倍是什么意思、验证到机器码的边界在哪里、已验证的解析器为什么会有 bug。'
---

<AsOf />

# 说法核对：哪些是真的

新闻和转述里关于 Rattle 的说法很多，不少是把"目标"说成了"结果"，或者漏掉了前提。这一页把常见的说法逐条对照官方原文。引文都链接到官方仓库固定的提交，点击可以核对。

## 一览

| 说法 | 结论 |
| --- | --- |
| 比 Rust 快 10 倍 | 容易被误读：说的是 debug 构建的速度，而且是目标 |
| zlib 比最快的未验证库快 1.5 倍 | 有前提：初步基准，只测了整文件解压 |
| 验证到机器码 | 准确，但有明确的信任边界 |
| 内存安全默认就有 | 有前提：必须是带证明的构建 |
| 没有未定义行为，所以不会崩 | 误读：仍然可能中止 |
| Rattle 是依赖类型语言 | 官方这么写，但容易误解 |
| 编译器是验证过的 | 有前提：验证的是后端 |
| 已验证的解析器出了 bug | 和官方说明不矛盾 |
| 黎曼猜想被证明了 | 需要分清是谁的成果 |
| Linux 能在它上面启动 | 准确，但说的是 x86 模型 |
| 主要是 Rust 代码，就是 Rust 换了层皮 | 推断不成立 |
| 有官方账号或代币 | 以仓库为准 |

## 逐条核对

### 比 Rust 快 10 倍

<p class="claim-tag warn">容易被误读</p>

> Rattle aims for 10x faster debug builds than Rust and fast incremental builds, with less than 100ms from an edit to a binary in incremental mode.
>
> —— [仓库首页](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md)

这句话说的是**编译速度**，不是程序运行的速度。"aims for"的意思是目标，不是实测出来的结论。而且限定了是 debug 构建。

### zlib 比最快的未验证库快 1.5 倍

<p class="claim-tag warn">有前提</p>

> A verified zlib that decompresses whole files about 1.5x as fast as libdeflate, the fastest unverified library in our preliminary benchmark.
>
> —— [仓库首页](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md)

三个前提：是"初步基准"；测的是"整文件解压"；对比的是 libdeflate 这一个库。

第三方网站 [rattle-lang.org](https://rattle-lang.org/compare) 补充说，在 4 KB 的小输入上速度会降到 libdeflate 的 0.2 到 0.36 倍。这个数字本站没有核实，列在这里供参考。

### 验证到机器码

<p class="claim-tag ok">准确，有边界</p>

> Rattle enables end-to-end verification of general-purpose programs, all the way down to their executable's bytes running on the target processor.
>
> Because the surface language does not currently have defined semantics, the frontend's compilation of Rattle source to MIR is trusted.
>
> —— [仓库首页](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md)

这个说法成立，但要连同官方自己列出的信任边界一起理解：

- 证明针对的是中间表示 MIR。从 MIR 到机器码由验证过的后端完成，有定理保证语义不变。
- 源码到 MIR 这一步是信任的。
- AnTT 证明检查器本身没有验证过。
- x86 和 Linux 是形式模型，和真实环境是否一致靠测试。
- 只对不包含外部代码的程序成立。

完整的列表见官方的[威胁模型](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/THREAT_MODEL.md)。

### 内存安全默认就有

<p class="claim-tag warn">有前提</p>

> `unsafe` blocks are verified along with everything else, so a verified program without foreign code has no undefined behavior.
>
> Rattle makes no guarantees for these builds, and even safe code can corrupt memory.
>
> —— [rattle/README.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md)

第二句说的是跳过证明的构建。只有带证明的构建才有保证；用 `--unproved` 或 `proved = False` 构建出来的程序，连安全代码都可能破坏内存。

### 没有未定义行为，所以不会崩

<p class="claim-tag bad">误读</p>

> A verified program can still abort by running out of stack or heap, and the backend's theorem allows a stack overflow at any call.
>
> —— [rattle/README.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md)

"没有未定义行为"不等于"不会中止"。已验证的程序仍然会在这几种情况下中止：栈或堆耗尽、panic（直接以 `SIGILL` 结束进程）、泛型类型过大或嵌套过深。

### Rattle 是依赖类型语言

<p class="claim-tag warn">官方这么写，容易误解</p>

> Rattle is a Rust-like, dependently-typed language.
>
> —— [仓库首页](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md)

依赖类型出现在用 AnTT 写的契约和证明里，比如类型里可以带一个只在证明中存在的字段 `even: { n % 2 ≡ 0 }`。可执行的运行时代码用的仍然是 Rust 风格的类型系统。

[Hacker News 的讨论](https://news.ycombinator.com/item?id=50953345)里有人提出了同样的疑问。[rattle-lang.org](https://rattle-lang.org/compare) 转述作者 Sujay Jayakar 在 12 月 19 日的澄清，大意也是如此。这是第三方转述，本站没有找到原帖核实。

### 编译器是验证过的

<p class="claim-tag warn">有前提</p>

> The front end, which lowers source to MIR, is proven memory safe apart from its calls into AnTT, but we trust it to be correct.
>
> The final `rattle` executable is not verified, since it statically links AnTT and we build it without checking proofs.
>
> —— [rattle/README.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md)

被验证的是**后端**：把 MIR 降到机器码的每一步都要证明保持语义。前端只证明了内存安全，正确性是信任的。

### 已验证的解析器出了 bug

<p class="claim-tag ok">和官方说明不矛盾</p>

发布两天后，有人在 Rattle 的解析器里找到了三个问题，[Hacker News 上有讨论](https://news.ycombinator.com/item?id=50958822)，官方仓库里也有对应的 [issue #53](https://github.com/anthropics/rattle/issues/53)。

解析属于前端。前端本来就是被信任的部分，不是被证明的，所以这件事和官方的说法不冲突。更一般的道理是：证明只能保证"符合规约"，规约本身没写对的情况不在证明的范围内。

本站没有逐条核实这些问题的细节。

### 黎曼猜想被证明了

<p class="claim-tag warn">要分清是谁的成果</p>

> Nearly all of Lean's Mathlib, as an AnTT library: over 230,000 theorems, translated and checked.
>
> An existing Lean proof of the Generalized Riemann Hypothesis, based on Levent Alpöge's proof with Claude, and translated into 1.4 GB of AnTT proof terms and checked. Note that this proof has not been peer-reviewed yet.
>
> —— [仓库首页](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md)

两件事要说清楚：

- 这是 **AnTT** 的演示成果，不是 Rattle 语言的。它想说明的是同一个检查器既能检查程序证明，也能撑得起研究级的数学证明。
- 广义黎曼猜想这一条，做的是把一个**已有的 Lean 证明**翻译成 AnTT 并检查通过。官方自己注明，这个证明还没有经过同行评审。

### Linux 能在它上面启动

<p class="claim-tag ok">准确，说的是 x86 模型</p>

> Linux boots on the model, from reset to a shell on four processors.
>
> —— [仓库首页](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md)

这里说的是 `x86-model/` 目录里的形式模型，主要用 Lean 实现。它是 Rattle 证明的目标平台，演示的是模型完整到能跑真实的内核和 GCC、Python、nginx、Doom 这些程序。

### 主要是 Rust 代码，就是 Rust 换了层皮

<p class="claim-tag bad">推断不成立</p>

> The Rattle compiler is written in Rattle, so something else has to compile it first. We use AnTT for this.
>
> —— [rattle/README.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md)

Rust 代码主要是 AnTT，它是用 Rust 写的。Rattle 的编译器用 Rattle 自己写，由 AnTT 引导构建出来。[rattle-lang.org](https://rattle-lang.org/compare) 的解释是，GitHub 的语言统计不认识 `.rt` 文件，所以显示成了 Rust。

### 有官方账号或代币

<p class="claim-tag bad">以仓库为准</p>

官方 README 没有列出任何社交账号、代币或官方网站，仓库的 homepage 字段也是空的。[rattle-lang.org](https://rattle-lang.org/compare) 提醒有仿冒的官方账号。凡是 README 里没有的"官方渠道"，都应该先怀疑。
