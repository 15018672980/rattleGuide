---
title: 证明
description: 'Rattle 的证明：编译器留下的目标是什么、证明文件怎么写、用 ? 占位和默认 tactic、循环不变式与度量、什么时候要手写，以及公理。'
---

<AsOf />

# 证明

这一页对应官方指南的"Proofs"和"Axioms"两节。原文：[GUIDE.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/GUIDE.md)。

## 目标是什么

对大多数安全代码，编译器自己完成关于内存的推理，留给你一组**目标**，也就是它需要你证明的事实。构建时会打印每一个还没闭合的目标，以及代码在那个位置已知的事实。

[契约](/guide/contracts)里的 `max` 有一个目标：返回值满足 `ensures`。它的证明写在这个 crate 的 `proofs/Lib.antt` 里：

```haskell
from RattleGenerated.Prelude use ThisTarget
mod proofs ⦃this_target : ThisTarget⦄ where

use Rattle.a.crate.needs as needs
from std.Logic use inl, inr

pub max {𝓁} : needs.max-needs {𝓁}
max = record { returns = λ known. elim known.if-x-y.branch [ inl way ↦ grind_qf | inr way ↦ grind_qf ] }
```

- **目标。** 编译器生成一个记录类型 `needs.max-needs`，`max` 的每个目标对应一个字段。一个证明就是这种类型的一个值，所以证明一个函数就像填一个结构体。
- **已知的事实。** `λ known. ..` 是一个闭包，它的参数放着你可以用的事实。这里 `known.if-x-y.branch` 说明 `if` 走了哪个分支。
- **证明本身。** `elim` 相当于 `match`，`if` 的每个分支对应一个臂。每个臂调用 `grind_qf`，这是一个用等式和算术来搜索证明的 tactic。
- **样板。** 像这样的证明文件开头两行是固定的，每个证明都要传递 `{𝓁}`。`mod` 后面的名字在 `Lib.antt` 里是 `proofs`，其他文件里通常就是文件自己的名字。`Rattle.a.crate.needs` 里的 `a` 是 crate 的名字。

## 没写完的部分

证明里还没完成的地方可以写 `?`，构建会告诉你那里需要什么。

也可以在 `proofs/Lib.antt` 里设一个**默认 tactic**，它会尝试每一个你还没有自己证明的目标：

```haskell
pub from Rattle.core.specs.Lemmas.Auto use auto as default_tactic
```

如果好几个目标需要同一个事实，在函数体里用 `prove!` 陈述一次：

```rust
let (left, right) = (a / 2, b / 2);
prove! { left + right < 256 };
left + right
```

这会增加一个叫 `prove` 的目标，后面的目标可以用 `known.prove` 引用它。`prove!` 永远不会执行，也不是函数契约的一部分。

## 循环和递归

要证明一个循环相关的性质，给它一个**不变式**，也就是每次迭代都成立的事实。要证明一个循环或者递归函数会终止，给它一个**度量**，也就是一个始终在减小的数。两者都写在 `proofs/Invariants.antt` 里。

## 什么时候要手写

用到裸指针的代码需要在分离逻辑里写[手写的证明](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/docs/BY_HAND.md)，工作量大得多。官方也说明，目前有些安全代码同样需要手写。

让 AI 助手按官方的流程来处理这些目标，见[让 AI 助手帮你写证明](/install/ai-assist)。

## 公理

公理是不加证明就接受的事实。默认情况下，证明不能使用任何公理。

如果需要经典数学，可以在 crate 的 Bazel 文件里允许排中律和选择公理：

```python
rattle_library(name = "shapes", axioms = ["Prim.Axiom.lem", "Prim.Axiom.ac"])
```

依赖这个 crate 的每个 crate 都必须列出同样的公理。验证程序时，每个公理的名字和类型都会被打印出来。

crate 不能自己声明公理，但可以使用 AnTT 库里的公理。公理会怎样影响你可以信任什么，写在官方的威胁模型里。
