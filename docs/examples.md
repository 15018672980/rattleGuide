---
title: 示例库
description: 'Rattle 官方文档里最有代表性的代码示例，按代码、规格、证明分开展示并逐段讲解：求较大值、按下标取元素、查找、偶数类型、Rust 方言。'
---

<AsOf />

# 示例库

Rattle 没有在线运行的地方，想看它长什么样只能读代码。这一页把官方文档里最有代表性的几段代码收在一起，按"代码、规格、证明"分开，每段都说明从哪里来、在做什么。

::: tip 关于代码的来源
下面的代码都直接取自官方仓库的固定提交，没有改动。本站没有运行环境，**不会伪造编译器的输出**；编译时实际打印出来的目标长什么样，要自己构建以后才能看到。
:::

## 最小的契约：求较大值

来源：[GUIDE.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md)。

::: code-group

```rust [src/Lib.rt：代码和契约]
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

```haskell [specs/Lib.antt：规格]
from Prim.Native.Nat use ℕ
from native.Bool use ltb
from std.Bool use cond

abbrev pub larger : ℕ → ℕ → ℕ
larger x y = cond (ltb x y) y x
```

```haskell [proofs/Lib.antt：证明]
from RattleGenerated.Prelude use ThisTarget
mod proofs ⦃this_target : ThisTarget⦄ where

use Rattle.a.crate.needs as needs
from std.Logic use inl, inr

pub max {𝓁} : needs.max-needs {𝓁}
max = record { returns = λ known. elim known.if-x-y.branch [ inl way ↦ grind_qf | inr way ↦ grind_qf ] }
```

:::

一个函数分三份写。**代码**里只有一行契约，说明返回值等于规格里的 `larger`。**规格**用 AnTT 定义什么叫"较大"。**证明**填编译器留下的目标：按 `if` 的两个分支分开，每个分支交给 `grind_qf` 去搜。这是 Rattle 程序的基本形状。

## 用证明换掉边界检查：按下标取元素

来源：[仓库首页](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/README.md)，完整代码在 [`vec` 这个示例程序](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/programs/vec)里。

```rust
#[total]
pub fn at(&self, index: usize) -> &T
    requires { index < length self.now }
    ensures { specs.IsAt self.now index result.now }
{
    unsafe { &*self.buffer.as_ptr().add(index) }
}
```

这段是官方用它来说明 Rattle 价值的例子。函数体直接做指针运算，没有任何检查，但它不是盲目的 `unsafe`：

- `requires` 把"下标没越界"的责任交给了每一个调用方，调用方必须在编译时证明这一点。
- `ensures` 保证返回的引用确实指向第 `index` 个元素。
- 这个 `unsafe` 块本身也在验证范围内。

## 分别说明各种结果：查找

来源：[rattle 这个 Agent Skill](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/skills/rattle/SKILL.md)。

```rust
#![targets("x86_64-linux")]

ghost { from native.List use get_elem? as item_at };

#[total]
pub fn find(items: &[u32], key: u32) -> Option<usize>
    ensures hit { (i : ℕ) → result ≡ Some i → item_at items.now i ≡ Some key }
    ensures miss { result ≡ None → (i : ℕ) → item_at items.now i ≢ Some key }
{
    let mut i = 0;
    while i < items.len() {
        if items[i] == key {
            return Some(i);
        }
        i += 1;
    }
    None
}
```

- 同一个 crate 里的另一个函数 `small`，见[让 AI 助手帮你写证明](/install/ai-assist#一个完整的例子)。
- `ensures` 可以写多条。`hit` 说明找到了时成立的事，`miss` 说明没找到时成立的事。
- `item_at` 是 `ghost { ... }` 导入的函数，只在证明里使用。
- 第一行声明只针对 64 位平台。

## 只存在于证明里的字段：偶数类型

来源：[GUIDE.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md)。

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

- `ghost even: { n % 2 ≡ 0 }` 是类型的不变式。这个字段在运行时不存在，但任何创建 `Even` 的代码都要证明 `n` 是偶数，任何拿到 `Even` 的代码都可以直接假设这一点。
- `Model` 说明在契约里把一个 `Even` 看成什么：一个自然数，值就是它的字段 `n`。所以 `new` 的契约可以直接写 `result ≡ 0`。

## 不写证明的写法：Rust 方言

来源：[GUIDE.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md)，完整程序在 [`word_frequency`](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/first_programs/word_frequency)里。

```rust
fn normalize(word: &str) -> String {
    word.chars()
        .filter(|c| c.is_alphabetic())
        .collect::<String>()
        .to_lowercase()
}
```

这和 Rust 没有区别。官方用它来说明：在 Rust 方言里，不写契约也不手写证明，Rattle 也能证明这个函数是安全的。当然，它只证明了安全。

## 仓库里还有哪些例子

官方仓库里有三个层次的例子可以读：

| 目录 | 内容 |
| --- | --- |
| [`tests/first_programs`](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/first_programs) | 26 个入门小程序，比如生命游戏、井字棋、迷宫、银行账户 |
| [`tests/programs`](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/tests/programs) | 展示某个单独功能的小程序，比如 `vec`、`cat`、`counter` |
| [`examples`](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/examples) | 完整的项目：一个编译器、zlib、光线追踪器 |
