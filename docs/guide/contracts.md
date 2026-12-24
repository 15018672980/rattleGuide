---
title: 契约
description: 'Rattle 的契约：requires 和 ensures 怎么写、子句里能用哪些名字、全部子句和属性的含义、引用怎么描述变化，以及类型的不变量与模型。'
---

<AsOf />

# 契约

这一页对应官方指南的"Contracts"一节。原文：[GUIDE.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md)。

## 契约是什么

契约说明一个函数假设什么，以及保证什么。

```rust
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

子句花括号里的内容是一个 AnTT 命题，它永远不会被执行。AnTT 调用函数时不写括号，所以 `specs.larger x y` 相当于 `specs::larger(x, y)`。这一句读作：返回值等于 `x` 和 `y` 里较大的那个。

## 子句里能用到哪些名字

编译器在每个子句里放入下面这些名字：

- **参数。** 函数的每个参数都用自己的名字。
- **返回值。** 在 `ensures` 里叫 `result`。
- **你的规格。** `specs` 是这个 crate 自己的 AnTT 库，来自它的 `specs/` 目录。子句不能调用 Rattle 函数，所以契约用的词汇都定义在这里。
- **你的类型和常量。** `types` 里是编译器为它们生成的 AnTT 定义，比如 `types.LIMIT`。
- **一个前置库。** 关于数字、列表和逻辑的常用定义总是可用。`ghost { from .. use .. };` 可以导入更多。

子句处理的是数学值：一个 `u8` 是自然数，一个 `Vec` 是列表。记号的含义见[关于这份翻译](/guide/#记号)。有符号整数的类型是 `ℤ`，有自己的一套运算符，比如 `x <ℤ pos 100`。

## 规格写在哪里

下面是 `larger` 的定义，来自 crate 的 `specs/Lib.antt`，和官方原文逐字一致：

```haskell
from Prim.Native.Nat use ℕ
from native.Bool use ltb
from std.Bool use cond

abbrev pub larger : ℕ → ℕ → ℕ
larger x y = cond (ltb x y) y x
```

导入之后，第一行说明 `larger` 接收两个自然数（`ℕ`），返回一个自然数。第二行把它定义成"`x < y` 时取 `y`，否则取 `x`"。`abbrev` 让证明可以透过这个名字看到它的定义。

## 所有子句和属性

| 写法 | 含义 |
| --- | --- |
| 不写契约 | 没有未定义行为；除了通过参数或静态量之外不做 IO；但可能 panic，或者永远不返回 |
| `requires { P }` | 每个已验证的调用方必须证明 `P`。运行时不做任何检查 |
| `ensures { Q }` | 函数返回时 `Q` 成立 |
| `#[never_panics]` | 函数不会 panic |
| `#[total]` | 函数不会 panic，并且只要没有线程被饿死，它就会终止。系统调用可能阻塞，所以 total 的代码不做 IO |
| `#[unconfined]` | 函数可以退出，可以做任意 IO，比如 `println!` |

可以用 `#![total]` 或 `#![never_panics]` 给整个 crate 设默认值，用 `#[partial]` 让某个函数退出 `#![total]`。Rust 方言的 crate 一般默认是 `#[unconfined]`，所以到处都可以做 IO。

一个用到 `println!` 的 `main` 必须是 unconfined，所以它不能是 total，也不能有 `ensures`。

## 引用怎么描述变化

引用需要一种方式来谈论"值变了"。对于 `&`，`x.now` 是它当前指向的值。对于 `&mut`，`x.old` 是调用之前的值，`x.new` 是借用结束时的值。所以下面这个契约说的是：新的向量等于旧的向量加上 `value`。

```rust
pub fn push(&mut self, value: T)
    ensures { self.new ≡ self.old ++ [ value ] }
```

## 契约的局限

- 契约永远排除不了栈耗尽。只有一个特殊的上限能排除堆耗尽。
- 泛型函数的契约假设它调用的 trait 方法也守约。
- 线程、`async` 和 IO 另有各自的限制，写在官方的参考文档里。

契约也可以描述 IO、锁和取消。

## 不变量与模型

类型也可以有契约。**不变式**是已验证代码对一个类型的每个值都保持为真的事实。**模型**是在契约里代表这个值的那个数学值。

```rust
use std::marker::Model;

#[derive(Drop)]
pub struct Even {
    n: u8,
    ghost even: { n % 2 ≡ 0 },
}

impl Model for Even {
    ghost Value = { ℕ };
    ghost Even = { λ n. n };
}

impl Even {
    #[total]
    pub fn new() -> Even
        ensures { result ≡ 0 }
    {
        Even { n: 0 }
    }
}
```

- **不变式。** `even` 是一个 `ghost` 字段，只存在于证明中。创建或修改 `Even` 的代码必须证明它；手里有一个 `Even` 的代码可以假设它。
- **模型。** `Value` 说明契约把一个 `Even` 看成自然数。下一行说明怎样从它的字段算出这个数（`λ n. n` 相当于闭包 `|n| n`）。这就是为什么 `new` 可以直接写 `result ≡ 0`。

这个例子留下两个目标，由[证明](/guide/proofs)一节里的默认 tactic 解决。trait 也可以有 ghost 成员。
