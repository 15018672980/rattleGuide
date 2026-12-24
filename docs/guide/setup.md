---
title: 起步：crate 与 Rust 方言
description: 'Rattle 起步：一个 crate 的目录结构、BUILD.bazel 怎么写、构建就是验证，以及怎么用 Rust 方言不写证明开始。'
---

<AsOf />

# 起步：crate 与 Rust 方言

这一页对应官方指南的"Setting up a crate"和"Starting without proofs"两节。

## 组织一个 crate

一个 crate 把代码、规格和证明分放在不同的目录里。想知道一个 crate 承诺了什么，只需要读它的契约、它的 `specs/`、契约用到的定义，以及它的 Bazel 文件，因为 AnTT 会替你检查证明。

| 路径 | 内容 |
| --- | --- |
| `src/` | 代码和契约，用 `.rt` 文件。不带契约的代码也可以用 `.rs` 文件 |
| `specs/` | 契约用到的定义，用 AnTT 写 |
| `proofs/` | 证明，也用 AnTT 写 |
| `lemmas/` | 可以给其他 crate 导入的证明 |
| `BUILD.bazel` | 一条 `rattle_library` 或 `rattle_binary` 规则 |

```python
load("@rattle//bazel:rules.bzl", "rattle_binary")

rattle_binary(
    name = "program",
    deps = ["@rattle//library/std"],
)
```

crate 的名字在它的 Bazel 文件里定义，根是 `src/main.rt` 或 `src/lib.rt`。在自己的 Bazel 模块里使用 Rattle 的方法，官方放在 [`tests/outside`](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/outside) 目录。

如果 crate 用了 `thread_local!`，或者有一个调用库的常量或静态量，比如 `AtomicUsize::new(0)`，要在规则里加上 `const_eval = True`。

## 构建就是验证

构建一个 crate 的同时会验证它，包括它的 `#[test]` 函数。除非 Bazel 文件把某些模块列为未证明，否则只要有证明不通过，构建就失败。验证通过的构建不会打印任何关于证明的信息，只有公理会被打印出来。在二进制的规则里写 `o3 = True`，可以得到优化过的可执行文件。

每次改动以后，构建都会把整个 crate 重新验证一遍，所以官方提供了几种加快的办法：

| 做法 | 怎么用 | 说明 |
| --- | --- | --- |
| 增量检查 | `bazel run //PACKAGE:NAME.dev` | 只重查改动的部分。加 `-- --only PREFIX` 可以限定到具体的函数。要验证整个程序，仍然需要一次普通的构建 |
| 跳过证明 | 规则里写 `proved = False` | 跳过这个 crate 和它依赖的证明。已验证的 crate 不能依赖它 |
| 不检查的构建 | `rattle build --unproved` | 跳过所有证明，不依赖 Bazel，支持 `--incremental` 和 `--watch`。这种构建没有任何保证，连安全代码也一样 |

## 不写证明起步

最容易的入门方式是 Rust 方言，用 `#![dialect(Rust)]` 或者直接用 `.rs` 文件。在这个方言里，溢出和越界下标会 panic，浮点数可以是 NaN，你声明的每个类型都可以被 drop。

比如下面这个函数，Rattle 不用任何契约和手写证明就能证明它是安全的：

```rust
fn normalize(word: &str) -> String {
    word.chars()
        .filter(|c| c.is_alphabetic())
        .collect::<String>()
        .to_lowercase()
}
```

这只说明程序是**安全的**。它仍然可能 panic、永远运行下去，或者打印错误的答案。

两种方言可以互相调用。指南的其他部分讲的是纯 Rattle。

### 方言和 Rust 还有哪些不同

下面这些来自官方的[方言说明](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/dialect/README.md)：

- **`#![dialect(Rust)]` 只管它所在的模块**，子模块也默认在方言里，除非子模块自己写 `#![dialect(Rattle)]`。
- **`.rs` 文件只管那一个文件。** 它里面不能写契约、ghost 代码或 `#![dialect(..)]`。想加契约，就把文件改名成 `.rt` 再加属性。`mod name;` 会去找 `name.rt`、`name.rs` 或 `name/mod.rs`。
- **条件编译。** `.rs` 文件可以用 `cfg`、`cfg_attr` 和 `cfg!`；`.rt` 文件只有 `cfg(test)`。
- **没有 lint。** `allow`、`deny`、`forbid` 这些都会被忽略。
- **默认按 Rust 2024 版的规则**，可以用 `--edition` 或规则里的 `crate_edition` 改成 2015、2018 或 2021。
- **比较操作没有定律。** `PartialEq`、`Ord`、`Hash` 在方言里用的是不带定律的版本，排序和哈希容器也是。想用带定律的版本，从 `std::lang::rust::native` 导入这些 trait。
- **`HashMap::new()` 和 `HashSet::new()` 的种子是固定的。** 如果键由对手决定，比如在服务器里，要显式指定 `RandomState`。
- **方法查找可能挑中你没想要的那个。** 编译器取第一个名字和类型都对得上的方法，库里的额外方法排在你的 trait 方法前面。要确保调用的是哪一个，通过 trait 来调用，比如 `Trait::name(&value)`。
