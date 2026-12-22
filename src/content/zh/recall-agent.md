---
title: "RecallAgent · 跨会话记忆"
description: "项目从 Flask 换到 FastAPI，后来又换成 Django。问助手「上一个框架是什么」，它却先找到了 Flask。"
date: 2026-12-15
order: 1
category: project
repo: "https://github.com/aliez1278873-hash/RecallAgent"
topics: [memory, tools, retrieval]
related: [version-rag, pdf-translation]
---

## “上一个”到底指哪一个

我把三条记录放到同一个项目里，按时间顺序写入。再开一个会话，问上一次用的框架。按向量相似度排，Flask 得了 0.699，FastAPI 是 0.685。两条记忆都在，顺序却反了。

这次把候选数从三条改成十条也没用。得先找准用户在问哪个项目、哪一项配置，然后再沿着这项配置的修改记录往回找。

| 同一份记录，换个问法 | 应该读到 |
| --- | --- |
| 现在用什么？ | Django |
| 上一个呢？ | FastAPI |
| 最早用的呢？ | Flask |

我从 LangChain 的 memory-agent 示例开始做，给它加了 SQLite 存储。现在每次换框架都能查到前一版。改了框架之后，之前聊过的编辑器偏好也还在。

## 先看看它到底写了什么

有一次，模型从 FastAPI 里截出了 API。原来的检查只看这个词有没有出现在用户的话里，于是错误的值也能通过。

现在程序会从原话里单独找出用户明确要换成的值，再和工具参数核对。命令行里可以看到模型提交的参数、数据库回执和版本记录。遇到答错的问题，我先查回执。记忆没存进去和存进去却没找到，查的是两处代码。

## 我把测试拆成了两次

第一次固定数据库内容，只看程序把哪些记忆交给模型。87 次读取中，原方案有 69 次取全了该取的内容，且没多拿一条。新方案是 87 次。往同一个项目里塞入更多相似记录后，还有 48 次没过，合计 375/423。

第二次让本地 Qwen3-1.7B 自己调工具。在 21 次需要写入的操作里，第一次参数就对的只有 10 次。校验、规范化和重试后，最终写成了 17 次。把读和写连在一起看，[29 组任务里有 24 组完整通过](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/runs/R14/summary.json)。

[看写入检查](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/guard.py) · [看每组结果](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/runs/R14/live-cases.json)
