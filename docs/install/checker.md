---
title: 我的机器能跑吗
description: '回答四个问题，判断你的电脑能不能构建和运行 Rattle：系统、CPU 是否支持 AVX2、内存和磁盘。附官方列出的全部硬件要求。'
---

<AsOf />

# 我的机器能跑吗

Rattle 没有安装包，只能从源码构建，而且只支持一个平台。在花几个小时之前，先确认机器合不合适。

<EnvChecker />

## 官方列出的要求

判断的依据来自 [rattle/README.md](https://github.com/anthropics/rattle/blob/3237c1496bb7566637d2bacf51c67d8c984d4e56/rattle/README.md)。官方把要求分成两档：

| 项目 | 使用编译器 | 从源码构建编译器 |
| --- | --- | --- |
| 系统 | x86-64 Linux | 同左 |
| CPU | 支持 AVX2 | 同左 |
| 内存 | 16 GiB | 32 GiB |
| 磁盘 | 约 10 GB | 跑完整测试需要 100 GB |
| 其他工具 | gcc、Bazelisk（装成 `bazel`）、能联网 | 另外需要 rustup、Bash 4.4 以上、coreutils 8.31 以上 |
| 时间 | 首次检查逻辑和标准库约 5 分钟（12 核） | 4 到 6 小时（12 核） |

因为官方只提供源码构建，实际上要满足的是右边一栏。

## 怎么查看自己的配置

在 Linux 上依次运行：

```sh
uname -m                               # 输出 x86_64 才是对的架构
grep -o avx2 /proc/cpuinfo | head -1   # 有输出就支持 AVX2
free -h                                # 内存总量
df -h .                                # 当前目录所在磁盘的剩余空间
bash --version                         # Bash 版本
ls --version                           # coreutils 版本
```

## 没有合适的机器

可以租一台 x86-64 Linux 云主机，内存至少 32 GiB。构建要 4 到 6 小时，按小时计费的话成本主要花在这段时间上。构建完成以后，日常使用只要 16 GiB 内存。

## 可以跑的话

接着看[安装教程](/install/)。
