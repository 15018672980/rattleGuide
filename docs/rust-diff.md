---
title: Rust 开发者速查
description: '给 Rust 开发者的 Rattle 差异速查表：运算需要证明、类型默认线性、panic 直接中止、没有 Cargo 和过程宏，以及最省事的起步方式。'
---

<AsOf />

# Rust 开发者速查

会 Rust 的话，读 Rattle 的代码几乎不需要适应：所有权、借用、结构体、枚举、trait、闭包、`async` 都在。差异集中在"什么地方要证明"上。这一页是单页清单，规则细节看[中文指南的语言规则](/guide/language)。

## 一张表看完差异

| 在 Rust 里 | 在 Rattle 里 | 详见 |
| --- | --- | --- |
| 越界下标会 panic；整数溢出在 debug 构建里 panic，release 构建里回绕 | 变成证明义务，证明不了就编译不过，运行时不检查 | [语言规则](/guide/language#运算需要证明) |
| 浮点运算可以产生 NaN | 运算符要证明结果不是 NaN | [语言规则](/guide/language#运算需要证明) |
| 每个类型默认可以 drop | 默认是线性的，值必须恰好被消耗一次；要自动 drop 就 `#[derive(Drop)]` | [语言规则](/guide/language#类型默认是线性的) |
| 泛型参数不需要额外约束 | 会 drop 一个 `T` 的泛型代码需要 `T: Drop` | [语言规则](/guide/language#类型默认是线性的) |
| panic 会栈展开，运行析构函数 | 直接用 `SIGILL` 结束进程，不运行析构函数 | [语言规则](/guide/language#panic-直接中止) |
| `str`、`[T]`、`dyn Trait` 是类型 | 不是类型。`&[T]`、`Box<dyn Trait>` 这样的指针是占两个字的库结构体 | [语言规则](/guide/language#每个类型都有大小) |
| 泛型总是单态化 | 单态化是可选的优化，类型可能在运行时才布局 | [语言规则](/guide/language#单态化是可选的) |
| `lock()` 和 `join()` 返回 `Result`，要 `unwrap()` | 不需要 `unwrap()` | [语言规则](/guide/language#线程) |
| `Pin` 是库提供的 | 是语言的一部分，用 `&pin mut` | [语言规则](/guide/language#pin-和-async) |
| `unsafe` 块是被信任的 | `unsafe` 也照样验证 | [语言规则](/guide/language#其他特性) |
| 手写 `PartialEq`、`Ord` 不用证明遵守定律 | 必须证明 | [语言规则](/guide/language#其他特性) |
| 一个类型对一个 trait 只能有一个实现 | 可以有多个具名的实现，比如 `impl Ord for Point as ByX` | [语言规则](/guide/language#其他特性) |
| 有 `static mut`、`union`、`repr(packed)`、`asm!` | 都没有 | [语言规则](/guide/language#还缺什么) |
| 有 Cargo、过程宏、构建脚本 | 都没有，用 Bazel | [语言规则](/guide/language#还缺什么) |
| 条件编译随便用 | `.rt` 文件里只有 `cfg(test)` | [起步](/guide/setup#方言和-rust-还有哪些不同) |
| 有 lint | 没有，`allow`、`deny` 都被忽略 | [起步](/guide/setup#方言和-rust-还有哪些不同) |
| `Relaxed` 原子操作就是 relaxed | 表现得像 acquire 或 release | [语言规则](/guide/language#线程) |
| `usize` 就是 64 位 | 可能被当成 32 位，除非声明 `#![targets("x86_64-linux")]` | [语言规则](/guide/language#运算需要证明) |
| 可执行文件带行号调试信息 | 只有函数名，没有行号表 | [语言规则](/guide/language#还缺什么) |

## 契约是新增的部分

Rust 里没有对应的东西。一个函数可以带这些：

```rust
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

- `requires { P }`：调用方必须先证明 `P`。
- `ensures { Q }`：返回时 `Q` 成立。
- `#[total]`：不 panic，而且会终止，所以不做 IO。
- `#[unconfined]`：可以做任意 IO，比如 `println!`。

契约花括号里是 AnTT，不是 Rust。它的函数调用不写括号，`specs.larger x y` 就是 `specs::larger(x, y)`。详见[契约](/guide/contracts)。

## 最省事的起步方式

不想一上来就写证明，可以用 Rust 方言。文件开头加 `#![dialect(Rust)]`，或者直接用 `.rs` 文件：

- 溢出、除零、越界像普通 Rust 一样在运行时检查并 panic。
- 浮点可以是 NaN，类型默认可以 drop。
- 不写任何契约，Rattle 也常常能自动证明程序是**内存安全**的。

代价是它只证明安全，不证明程序算得对，也不保证不 panic。等哪一段代码需要更强的保证，把文件改名成 `.rt`，给它加契约，两种方言可以互相调用。

## 三个容易踩的坑

**把 drop 当成理所当然。** 一个没有派生 `Drop` 的结构体，值离开作用域就是编译错误。要么派生 `Drop`，要么用一个列出全部字段的模式把它消耗掉。

**以为程序不会崩。** 已验证的程序仍然可能中止：栈或堆耗尽、panic、泛型类型过大或嵌套过深。

**以为 `--unproved` 构建出来的东西有保证。** 跳过证明的构建没有任何保证，官方说连安全代码都可能破坏内存。
