---
title: "VersionRAG · 多版本文档检索"
description: "把 Pydantic V2 的代码改回 V1，model_dump() 该换成什么？文档里有答案，只是迁移表写的是另一个方向。"
date: 2026-12-15
order: 2
category: project
repo: "https://github.com/aliez1278873-hash/VersionRAG"
topics: [retrieval, tools]
related: [recall-agent, pdf-translation]
---

## 同一张表可以读出两个答案

Pydantic 的迁移指南把旧方法放在左边，新方法放在右边。查 `dict()` 时，搜索能找到下面这一行。

| V1 | V2 |
| --- | --- |
| `dict()` | `model_dump()` |

用户如果在维护旧项目，手里拿的却是 V2 的代码，照着表从左往右答就反了。这个问题在第一轮评测之后才暴露出来。

我把迁移问题单独处理。程序先判断从哪一版改到哪一版，再按方向返回方法名和[原文行](https://github.com/pydantic/pydantic/blob/df05e69a8a3fb37628a0e3a33518ca0425334bc9/docs/migration.md#L142)。要是用户接着问参数能不能原样搬过去，就需要再查具体说明。改完后，另留的 12 道方向题都通过了。

## 中文问题为什么更容易找偏

这个小知识库收了 17 份英文文档，来自 Pydantic 1.10.15 和 2.10.6。我用 RAGLite 做底层检索，想知道同一个问题用中文问，会漏掉多少证据。

我整理了 20 对中英文问题。用英文向量模型直接查，两种问法都能找到证据的只有 7 对。后来我保留原问走多语言检索，同时把中文术语映射成文档里的英文写法，保留异常名和函数名。两路结果合起来，命中变成了 17 对。

## 多加一路也有代价

在 60 道有答案的题上，我看了前五个结果能覆盖多少目标证据。下表按题取平均。

| 检索方案 | 中文 30 题 | 英文 30 题 |
| --- | ---: | ---: |
| 原问配英文模型 | 36.67% | 88.33% |
| 术语改写配英文模型 | 80.00% | 88.33% |
| 改写和多语言检索合并 | 75.00% | 80.00% |

最省事的改写方案在这批题里反而更好。我保留了在开发集上选定的双路配置，也把这组对照放进了仓库。以后再调权重，可以拿同一批问题看哪些证据被挤出了前五名。

[检索实现](https://github.com/aliez1278873-hash/VersionRAG/blob/main/phase3/search.py) · [各组原始指标](https://github.com/aliez1278873-hash/VersionRAG/blob/main/runs/007-eval/metrics.json)
