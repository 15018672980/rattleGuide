---
title: 让 AI 助手帮你写证明
description: '官方随 Rattle 发布的两个 Agent Skill 是什么、怎么用：给模型定的工作循环、一条不许削弱契约的规矩，以及人要负责审查什么。'
---

<AsOf />

# 让 AI 助手帮你写证明

Rattle 是为"AI 写代码"这个场景设计的。写证明最费时间，也最适合交给模型。官方随仓库发布了两个 Agent Skill，告诉支持这种格式的编码工具该怎么写、怎么证。

这一页整理自 [skills/rattle](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/skills/rattle) 和 [skills/antt](https://github.com/anthropics/rattle/tree/3237c1496bb7566637d2bacf51c67d8c984d4e56/skills/antt) 两个目录，要点以原文件为准。

## 两个 Skill 各管什么

| Skill | 用途 |
| --- | --- |
| `rattle` | 写、证明、优化 Rattle 程序。管 `.rt` 文件里的契约、循环不变式、未闭合的证明目标和证明报错 |
| `antt` | 写和检查 AnTT 里的定义与证明。管语法、tactic 和报错 |

Skill 是普通的文件夹，里面是一个 `SKILL.md`。它们用的是通用的 Agent Skills 格式，官方的说法是"复制到你的工具的 skills 目录里"就行。模型用哪家的都可以，Skill 只是一份说明。

::: warning Skill 不能代替工具链
Skill 只是告诉模型"怎么做"。要真正检查证明，仍然得先把 Rattle 编译器构建好。先看[安装教程](/install/)。
:::

## 官方给模型定的工作循环

这是 `rattle` 这个 Skill 里的流程，人照着做也合适。

1. **先写规格、代码和契约。** 在 `proofs/Lib.antt` 里放好默认 tactic 那一行。
2. **运行增量检查。** `bazel run //PACKAGE:NAME.dev`，只查部分函数时加上 `-- --only PREFIX`。一个小的 crate 几秒就有结果，所以每改一次就跑一次。
3. **读输出。** 编译器会列出每一个没证明的目标、在那个位置可以用的事实，以及可以直接粘贴的文本。Skill 特别提醒：**不要猜名字，照抄**。输出太长时先过滤：`grep -E '^error|^    goal'`。
4. **先给每个循环写不变式**，再看自动化工具能解决多少。
5. **逐个处理剩下的目标。** 先问：从打印出来的事实能不能推出它？推不出，说明不变式或者被调用函数的 `ensures` 写弱了，要去加强。推得出，就给 tactic 加一条引理，或者直接回答这一个目标。
6. **`bazel build` 退出码为 0 才算完成。** 增量检查不给出结论，测试要用 `NAME.tests.dev` 单独跑。

Skill 里还有一句给打气的话：有未闭合的目标是常态，大多数证明最后归结为几条不长的归纳引理。缺一条库里的引理不算走投无路，自己陈述并证明它。做完一个 crate 通常要跑二十次以上。

## 一条重要的规矩

`rattle` 这个 Skill 专门写明了：**不许靠削弱契约、加强 `requires`，或者加 `proved = False`、`unproved`、`axioms` 来换取通过**，除非用户明确要求。某个结论证不出来，就说明哪个目标是开放的、为什么。

这条规矩也是给人看的。它对应的正是形式化验证的老问题：证明只保证代码符合规约，规约写歪了，证明再漂亮也没有意义。

## 人要负责什么

Skill 把流程定下来以后，人的工作集中在这几件事上：

- **审契约。** `requires` 和 `ensures` 说的是不是你真正想要的行为。
- **审引理和公理。** 引入的引理有没有证出来，构建时打印的公理是不是你愿意接受的。
- **审假设。** 程序的结论建立在[威胁模型](/claims#验证到机器码)列出的那些信任之上。

## 一个完整的例子

下面是 `rattle` 这个 Skill 里给的 crate。`BUILD.bazel`：

```python
load("@rattle//bazel:rules.bzl", "rattle_library")

rattle_library(name = "sift", deps = ["@rattle//library/std"])
```

`src/lib.rt`：

```rust
#![targets("x86_64-linux")]

ghost { from native.List use get_elem? as item_at };

#[total]
pub fn small(items: &[u32], limit: u32) -> Vec<u32>
    ensures { result ≡ specs.below limit items.now }
{
    let mut kept = Vec::new();
    for &x in items {
        if x < limit {
            kept.push(x);
        }
    }
    kept
}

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

几个值得注意的地方：

- 第一行 `#![targets("x86_64-linux")]` 说明只针对 64 位平台。不写的话，每个证明目标还要在 `usize` 只有 32 位的情况下成立。
- `ghost { ... }` 导入一个只在证明里用的函数。
- `find` 的两个 `ensures` 分别说明找到和没找到时成立的事实。`item_at` 取出列表里的第 `i` 个元素。

规格文件 `specs/` 和证明文件 `proofs/` 里要写的内容，以及每个 AnTT 文件开头的那段导入，都在 [Skill 原文](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/skills/rattle/SKILL.md)里，这里不重复。

## AnTT 这一边

`antt` 这个 Skill 讲的是 AnTT 本身：一个依赖类型的证明检查器，语法像 Agda，核心是立方类型论。它没有 Lean 那样的 tactic 脚本，`rw`、`simp`、`omega`、`grind` 都是放在证明位置上的项。Skill 特意提醒，Lean 和 Agda 的习惯经常写出不对的文本。

单独使用 AnTT 时的几个命令：

```sh
cargo build --release -p antt          # 构建 AnTT
antt check --allow-holes src/Foo.antt  # 边写边查，显示目标和错误
antt check src                         # 最终检查，退出码 0 表示没有遗漏
antt info src/Foo.antt:12:7            # 看某个位置的目标或类型
antt fmt src/Foo.antt                  # 格式化，整理导入
```

退出码的含义：0 是通过，1 是被拒绝，2 是命令用错了，3 是达到了某个限制。

在 Rattle 的 crate 里不需要单独调用这些命令，`bazel run //PACKAGE:NAME.dev` 就相当于 `antt check --allow-holes`。
