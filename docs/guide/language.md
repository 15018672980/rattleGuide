---
title: 语言规则
description: 'Rattle 的语言规则：哪些运算需要证明、类型默认线性、panic 直接中止、单态化可选、线程与死锁、Pin 与 async、SIMD，以及还缺什么。'
---

<AsOf />

# 语言规则

这一页对应官方指南的"The language"和"What is missing"两节。原文：[GUIDE.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md)。

## 运算需要证明

Rattle 不在运行时检查溢出和越界下标。下面每一种写法都会产生一条证明义务：

| 你写的 | 你要证明的 |
| --- | --- |
| `a + b`、`a - b`、`a * b`、`-a` | 不会溢出 |
| `a / b`、`a % b` | `b` 不是零，并且商不溢出 |
| `a << n`、`a >> n` | `n` 不是负数，并且小于 `a` 的位数 |
| `a[i]` | `i` 在范围内 |
| `&a[i..j]` | 范围在界内。对字符串来说，还要落在字符边界上 |
| `n as u8` | 这个数放得下。`usize` 可能只有 32 位，除非 crate 声明了 `#![targets("x86_64-linux")]` |
| `f32` 或 `f64` 上的算术 | 结果不是 NaN |

想要回绕，用 `wrapping_add` 这样的方法。想允许 NaN，用 `std::num::MaybeNan<f64>`。

只有运算符和 `f64::sqrt` 会排除 NaN。所以像 `mul_add` 和 `hypot` 这样的方法，在一个已验证的程序里仍然可能产生 NaN。

## 类型默认是线性的

除非实现了 `Drop`，否则类型是线性的。Rattle 一共有三种类型，区别在于值离开作用域时发生什么：

- **线性（默认）。** 一个值必须恰好被消耗一次，让它自己离开作用域是错误。
- **`Drop`。** 这些类型是仿射的，和 Rust 里的大多数类型一样，值可以离开作用域。编译器这时会 drop 它，可以选择运行你自己的析构函数。
- **`Copy`。** 值也可以离开作用域，而且可以用 `memcpy` 自由复制。这些类型没有析构函数。

类型参数默认也是线性的，所以会 drop 一个 `T` 的泛型代码需要 `T: Drop` 这个约束。对于你自己的类型，派生 `Drop` 就能得到 Rust 的通常行为：

```rust
#[derive(Drop)]
struct Pause {
    is_over: bool,
}
```

你也可以用一个列出全部字段的模式来消耗一个线性值。线性并不能排除泄漏，因为安全代码仍然可以把一个值留在一个静态量里，或者留在一个 `Rc` 形成的环里。

要添加析构函数，实现 `fn drop(&mut self) { .. }`。编译器在析构函数运行之后才 drop 每个字段，所以含有线性字段的类型不能实现 `Drop`。

## panic 直接中止

Rattle 没有栈展开。panic 会用 `SIGILL` 结束进程，不运行任何析构函数。库里的大多数 panic 会往标准错误打印一条消息，但 `panic!` 和 `assert!` 一般只在 Rust 方言的 crate 里才这样做。栈溢出会用 `SIGTRAP` 静默地结束进程。

## 单态化是可选的

编译器可以只编译一次泛型函数，在运行时传入各个类型的大小和方法，类似 Swift。它也可以像 Rust 那样，为特定的类型专门化这个函数。所以单态化只是一种优化。无论哪种方式，一个函数对满足约束的每一种类型只验证一次。

因为泛型代码可能在运行时才安排类型的布局，所以当一个类型过大、包含自身或者嵌套过深时，它可能中止。默认的深度上限是 128，可以用 `--//bazel:max_type_depth` 修改。

## 每个类型都有大小

`str`、`[T]` 和 `dyn Trait` 在 Rattle 里不是类型。取而代之的是，像 `&[T]` 和 `Box<dyn Trait>` 这样的指针是占两个字的库结构体。只有泛型项明确支持时，才能把这些东西作为参数传给它。你也可以给自己的指针类型加上 `dyn` 支持。

## 线程

普通的 `Mutex` 不需要任何证明，但可能死锁。要排除死锁，用 `Mutex<T, Leveled>`，它给每把锁一个数字编号的层级。然后你要证明代码总是从最高层级的锁取到最低层级的，并且释放每一个 guard。

只有当 `main` 是 `#[total]` 时，Rattle 才证明一个程序没有死锁，这意味着 `main` 不能读也不能写。和 Rust 不同，`lock()` 和 `join()` 不需要 `unwrap()`。

drop 一个 `JoinHandle` 会分离它对应的线程。`Relaxed` 的原子操作表现得像 acquire 或 release。

## Pin 和 async

Pin 是语言的一部分。future 通过 `&pin mut` 引用来轮询。一个被 pin 住的值，它的字段如果标了 `pin`，也会被 pin 住。`Pin<&mut T>` 和 `Pin<Box<T>>` 分别是 `&pin mut T` 和 `PinBox<T>` 的别名。

`async` 块可以带和 `async fn` [一样的子句](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/programs/blocks/src/main.rt)。`async` 闭包的限制更多，目前它们不能带子句，也不能把捕获的东西借出去。

## SIMD

`Simd<T, N>` 是一个有 `N` 条通道的向量，`N` 是 2 的幂，最大到 64。它的运算符不需要证明：整数通道回绕，浮点通道可能变成 NaN，整数除法在除数为零时 panic。在契约看来，一个向量就是它各条通道组成的列表，每种操作都规定了[单条通道里发生什么](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/library/core/specs/Numbers/Simd.antt)。

## 其他特性

- **trait 定律。** 手写的 `PartialEq` 或 `Ord` 实现必须证明自己遵守定律，比如排序是可传递的。它的规格写在 `specs/Impls.antt`，证明写在 `proofs/Impls.antt`。
- **具名实现。** 一个类型可以用多种方式实现同一个 trait，任何 crate 都可以添加一个[具名的实现](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/programs/orders/README.md)，比如 `impl Ord for Point as ByX`。
- **闭包也有契约。** 所以调用一个 `F: Fn(u8)` 意味着要证明它的 `requires`。加上 `F: Unconditional` 约束，就只接受总是可以被调用的闭包。
- **`unsafe` 代码。** `unsafe` 标出借用检查器不够用的地方，这时改为在逻辑里证明安全。
- **内联汇编。** [`asm fn`](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/logic/assembly/README.md) 里是机器代码，它会被对照自己的契约来验证。
- **借用检查。** [借用检查器](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/compiler/borrowck/README.md)沿着每条路径分别跟踪借用，所以在一个分支里返回一个借用，不会挡住其他的分支。

## 还缺什么

官方自己列出的不完整之处：

- **语言特性。** 没有 `static mut`、`union`、`repr(packed)`、用在枚举上的 `repr(C)`、`asm!`、`core::arch` 和 `include_bytes!`。也没有过程宏、构建脚本和包管理器。
- **完整的标准库。** 常用的类型大部分都有，但缺少其中不常用的方法，而且不能启动进程。`os::linux` 只有部分系统调用，没有 `mmap` 和 `io_uring`。
- **库的契约。** 除了少数几个模块，库已经证明了安全，但大部分还没有功能性的契约。比如，你证明不了和某些迭代器产出什么有关的事情。
- **经过验证的 FFI。** 调用外部函数时，把它的契约当作公理，没有定理覆盖生成的可执行文件。被外部代码回调的程序需要 `proved = False`。
- **完整的证明生成。** 对某些安全代码，编译器生成不了证明；对某些合法的函数，它生成的证明通不过检查。非常大的函数和 crate 还可能超出 AnTT 的步数上限。
- **泛型类型的编译期检查。** 过大、嵌套过深或者包含自身的类型可能编译通过，然后在运行时中止，哪怕程序已经验证过。
- **调试信息。** 可执行文件里有函数名，但没有行号表和栈展开表。被内联的函数在性能分析器和调试器里显示为调用者的名字。
