---
title: 安装教程
description: 'Rattle 安装教程，整理自官方 README：需要什么机器、四步完成源码构建、跑第一个程序、日常开发怎么加快，以及国内网络和常见问题。'
---

<AsOf />

# 安装教程

这一页整理自 [rattle/README.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md) 的"Getting started"和"Building from source"两节。**本站没有实际跑过这个构建**，因为没有符合条件的机器，所以每一步都以官方原文为准。

::: tip 先确认机器
构建需要带 AVX2 的 x86-64 Linux、32 GiB 内存和 4 到 6 小时。不确定的话先做[环境自检](/install/checker)。
:::

## 三条路

| 路径 | 官方是否支持 | 说明 |
| --- | --- | --- |
| x86-64 Linux 的实体机或云主机 | 是 | README 唯一给出的做法 |
| Windows 上的 WSL2 | 否 | 本站没有验证 |
| Linux 虚拟机或 Docker | 否 | 本站没有验证。[issue #1099](https://github.com/anthropics/rattle/issues/1099) 有人提议做 Docker 镜像和开发容器 |

下面的步骤按第一条路写。

## 准备工具

- x86-64 Linux，CPU 支持 AVX2
- 32 GiB 内存
- [rustup](https://rustup.rs)
- [Bazelisk](https://bazel.build/install/bazelisk)，装好以后命令名是 `bazel`
- gcc，能联网
- Bash 4.4 以上，GNU 命令行工具（coreutils 8.31 以上）

## 第一步：克隆仓库

```sh
git clone https://github.com/anthropics/rattle
cd rattle/rattle
```

后面的命令都在 `rattle/rattle` 目录里运行。引导过程要用到旁边的 `x86-model` 目录，所以要克隆完整的仓库。

::: warning 在 Windows 上克隆
仓库里有一些 Windows 无法检出的路径名（[issue #49](https://github.com/anthropics/rattle/issues/49)、[#1459](https://github.com/anthropics/rattle/issues/1459)），直接在 Windows 上克隆可能失败。如果打算用 WSL2，请在 WSL 里克隆。
:::

## 第二步：添加 Rust 目标

```sh
(cd ../antt && rustup target add x86_64-unknown-linux-musl)
```

## 第三步：构建编译器

```sh
./bootstrap.sh
```

这个脚本做三件事：

1. 用 Cargo 构建 AnTT。
2. 用 AnTT 运行一个小型的 Rattle 编译器，把真正的编译器源码编译成可执行文件。
3. 让编译器把自己重新构建四次，最后两次 O3 构建必须逐字节一致。

结果是 `build/rattle`。要有心理准备的几点：

- 12 核机器要 **4 到 6 小时**。
- 正常的构建过程中，**可能一个多小时没有任何输出**。
- 它会打印一条提示，说有些函数没有被编译。官方说明这是无害的。

改了编译器或者程序逻辑以后，用现有的编译器重新构建大约要 45 分钟：

```sh
./bootstrap.sh build/rattle
```

## 第四步：跑第一个程序

```sh
echo hello | bazel run //tests/programs/cat   # 证明一个复制输入的程序，然后运行它
bazel test //tests/runner/stack:stack_test    # 运行一个 crate 的 #[test] 函数
```

第一次运行会检查逻辑和标准库，12 核机器上大约 5 分钟。

## 日常开发怎么更快

每次改动以后，普通的构建都会把整个 crate 重新验证一遍，比较慢。官方给了三种加快的办法：

| 做法 | 命令 | 效果 |
| --- | --- | --- |
| 增量检查 | `bazel run //PACKAGE:NAME.dev` | 只重查改动的部分。加上 `-- --only PREFIX` 可以只查指定的函数 |
| 跳过证明 | 在规则的参数里写 `proved = False` | 跳过这个 crate 和它依赖的证明。已验证的 crate 不能依赖它 |
| 不用 Bazel | `rattle build --unproved` | 跳过所有证明，支持 `--incremental` 和 `--watch` |

::: danger 跳过证明就没有保证
后两种做法构建出来的程序没有任何保证，连安全代码都可能破坏内存。只能用来快速试语法，不能当作验证过的结果。
:::

增量检查不给出最终结论。一个程序算不算验证通过，只看 `bazel build` 的退出码是不是 0。

## 用在自己的项目里

官方在 [`tests/outside`](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/outside) 给了一个在自己的 Bazel 模块里使用 Rattle 的例子。项目结构怎么写，见[中文指南的起步一节](/guide/setup)。

## 常见问题

**一个多小时没有输出。** 正常，官方特意说明了这一点。

**提示有些函数没有被编译。** 官方说明这是无害的。

**中途退出，提示内存不足。** 引导需要 32 GiB 内存。第三方网站 rattle-lang.org 报告在 15 GiB 内存的机器上编译器内存溢出，这个结果本站没有核实。

**下载依赖失败。** 构建过程中要联网下载好几样东西，见下一节。

## 国内网络

这一节是通用做法，**本站没有在 Rattle 的构建里验证过**，以各镜像站自己的说明为准。

构建要下载的东西有三种，国内可能很慢。

**Rust 工具链**（由 rustup 下载）。可以用清华镜像，在终端里设置两个环境变量：

```sh
export RUSTUP_DIST_SERVER=https://mirrors.tuna.tsinghua.edu.cn/rustup
export RUSTUP_UPDATE_ROOT=https://mirrors.tuna.tsinghua.edu.cn/rustup/rustup
```

**Cargo 依赖**（构建 AnTT 时下载）。在 `~/.cargo/config.toml` 里换成镜像源：

```toml
[source.crates-io]
replace-with = 'mirror'

[source.mirror]
registry = "sparse+https://mirrors.tuna.tsinghua.edu.cn/crates.io-index/"
```

**Bazel 本身和它管理的依赖**。Bazelisk 从 GitHub 下载 Bazel，Bazel 再去各自的地址下载依赖。这两步没有统一的镜像，常见的做法是给终端设置代理环境变量（`https_proxy`）再运行构建。
