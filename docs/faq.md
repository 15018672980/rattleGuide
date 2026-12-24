---
title: 常见问题
description: '关于 Rattle 的常见问题：能不能用于生产、Windows 和 macOS 能不能跑、是否必须用 Claude、真的比 Rust 快吗、有没有包管理器和在线运行。'
# 给搜索引擎的 FAQ 结构化数据。内容是下方各节的简短回答，修改正文时记得同步。
head:
  - - script
    - type: application/ld+json
    - '{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"能用在工作项目里吗？","acceptedAnswer":{"@type":"Answer","text":"不能。Rattle 是研究预览版，官方说明不做维护、没有做安全审计，不要用于生产。"}},{"@type":"Question","name":"Windows 或 macOS 能跑吗？","acceptedAnswer":{"@type":"Answer","text":"官方只支持带 AVX2 的 x86-64 Linux，没有给出其他平台的做法。"}},{"@type":"Question","name":"必须用 Claude 吗？","acceptedAnswer":{"@type":"Answer","text":"不必须。工具链用 Cargo 和 Bazel 构建，AI 辅助是可选项。"}},{"@type":"Question","name":"它真的比 Rust 快吗？","acceptedAnswer":{"@type":"Answer","text":"官方原话是目标是 debug 构建比 Rust 快 10 倍，说的是编译速度而且是目标。运行速度要看具体场景。"}},{"@type":"Question","name":"有在线运行的地方吗？","acceptedAnswer":{"@type":"Answer","text":"没有。Rattle 只编译到 x86-64 Linux，没有浏览器可用的版本。"}},{"@type":"Question","name":"有包管理器吗？","acceptedAnswer":{"@type":"Answer","text":"没有。目前用 Bazel 管理，也没有过程宏和构建脚本。"}}]}'
---

<AsOf />

# 常见问题

## 能用在工作项目里吗

不能用。官方在仓库首页写明：这是研究预览版，不做维护，不接受贡献，没有做安全审计，不要用于部署，也不要用它验证不可信或恶意的代码。

## Windows 或 macOS 能跑吗

官方只支持带 AVX2 的 x86-64 Linux。README 没有给出 WSL、Docker 或虚拟机的做法，本站也没有验证过这些路是否走得通。另外仓库里有一些 Windows 检出不来的路径名（[issue #49](https://github.com/anthropics/rattle/issues/49)、[#1459](https://github.com/anthropics/rattle/issues/1459)），直接在 Windows 上 clone 可能失败。

最稳妥的做法是用 x86-64 Linux 的机器或云主机。先[测一下你的机器能不能跑](/install/checker)。

## 必须用 Claude 吗

不必须。按 README，工具链用 Cargo 和 Bazel 构建，构建和运行都不需要任何模型服务，也不需要账号。

AI 辅助是可选项。官方提供了两个 Agent Skill，让支持这种格式的编码工具按官方的流程帮你写证明，和用哪家的模型无关。详见[让 AI 助手帮你写证明](/install/ai-assist)。

## 用中文会被封号吗

这个问题在官方仓库的 issue 里出现过（[#280](https://github.com/anthropics/rattle/issues/280)、[#1484](https://github.com/anthropics/rattle/issues/1484)）。

构建和使用 Rattle 本身不需要任何账号，不存在封号的问题。如果你用 AI 助手，会不会被拒绝服务取决于那个模型服务的使用政策，和 Rattle 这个项目无关。官方 README 没有就此作出说明，本站无法代答。

## 它真的比 Rust 快吗

要分成三件事来看：

- **编译速度**：官方的目标是 debug 构建比 Rust 快 10 倍。这是目标，不是实测数据。
- **增量构建**：目标是从改完代码到生成二进制不到 100 毫秒。同样是目标。
- **运行速度**：看场景。官方给的例子是验证过的 zlib 在整文件解压上比 libdeflate 快约 1.5 倍，这是初步基准。

逐条的原文见[说法核对](/claims)。

## 它和 Rust 最主要的区别是什么

语法、所有权、标准库都很像，主要的区别是：类型系统解决不了的安全问题要写证明；整数运算和下标访问不在运行时检查，而是变成证明义务；类型默认是线性的；panic 直接中止进程，不做栈展开。

完整的清单见 [Rust 开发者速查](/rust-diff)。

## 没有运行时检查，出错了怎么办

没有"运行时才出错"这条路：证明写不出来，代码就编译不过。

Rust 方言是例外。在 `#![dialect(Rust)]` 或 `.rs` 文件里，溢出和越界会像普通 Rust 一样在运行时检查并 panic。

## 证明写不出来怎么办

这是学习 Rattle 最花时间的地方。官方给的流程是：

1. 运行增量检查，编译器会打印每一个还没证明的目标，以及在那个位置已知的事实。
2. 可以在证明里写 `?` 占位，编译器会告诉你那里需要什么。
3. 先给循环写不变式，再看自动化工具能解决多少。
4. 剩下的目标一条一条补引理，也可以让 AI 助手按官方的 Skill 来写。

详见[中文指南的证明一节](/guide/proofs)。

## 有在线运行的地方吗

没有。Rattle 只编译到 x86-64 Linux 可执行文件，没有 WASM 目标，浏览器里跑不了。构建一次要 4 到 6 小时和 32 GiB 内存，所以第三方的网站也都没有提供在线编译。本站也不提供。

想看代码长什么样，可以看[示例库](/examples)。

## 能调用 C 的库吗

可以调用，但这部分没有被验证。官方的说法是：调用外部函数时，把声明的契约当作公理，没有定理覆盖生成的可执行文件。被外部代码回调的程序需要标成 `proved = False`。

## 有包管理器吗

没有。官方目前用的是 Bazel 驱动的方式，类似单个大仓库，也没有包注册中心。过程宏和构建脚本也还没有。

## 我是从 R 的 Rattle 过来的

那你要找的是 Togaware 做的 [Rattle](https://togaware.com/projects/rattle/index.html)，一个 R 语言的数据挖掘图形界面，和本站讨论的编程语言没有关系。

## 我该花时间学它吗

- **做真实项目的工程师**：现在不用学。了解它的思路就够了：以后 AI 写的代码多了，人的工作会往"写清楚规约、检查信任边界"这边移。
- **做系统编程、对形式化验证有兴趣**：值得读官方指南和示例，看它怎么把证明嵌进一门普通的系统语言。
- **研究编程语言或程序验证的**：仓库里有完整的 MIR 语义、程序逻辑、后端的精化定理和 x86 模型，是很好的材料。
