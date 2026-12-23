---
title: "RecallAgent · 上一个框架是什么？"
description: "我给同一个项目换了两次后端框架。新开一个会话，助手能说出现在用哪个。那夹在中间的那个，它还记得吗？"
date: 2026-12-15
order: 1
category: project
repo: "https://github.com/aliez1278873-hash/RecallAgent"
topics: [memory, tools, retrieval]
related: [version-rag, pdf-translation]
---

写代码时，跟助手说一遍「这个项目用 Flask」很容易。麻烦的是后来换了框架。新开一个会话，我希望它能接着聊眼下的代码。等我回过头排查旧问题，又希望它记得改动之前的样子。

我在 LangChain 的 memory-agent 示例上做了个能跨会话记事的助手，把记忆存进本地的 SQLite。为了看清一句话到底改了什么，我把模型给出的参数、写入回执和最后的回答都留在了命令行里。

## 给同一个项目换两次框架

这次演示我用了一份空数据库。在 Alpha 项目的第一个会话里，我用英文告诉它，记住我的后端框架是 Flask。输出有点长，先看开头几行。程序从这句话里单独取出了「后端」「框架」和「Flask」。

![终端识别出新增记忆，属性是后端框架，值为 Flask](/projects/recall-agent/first-write.png)

*本地终端实录，截取写入意图。ADD 表示准备新增一条记忆。*

第二次打开 Alpha，我让它把 Flask 改成 FastAPI。第三次又换成 Django。等到第四个会话，我没再提过任何框架名，直接用三种问法去查同一件事。

![第四个会话中，当前、上一个、最早的框架分别为 Django、FastAPI 和 Flask](/projects/recall-agent/thread.png)

*输入 /thread 回看这轮对话。中间那行 FastAPI 是我最关心的答案。*

我还换了个项目试试。用户名没动，只把 Alpha 切成 Beta。敲一下 `/active`，它回了个空列表。再问现在用什么框架，这次它说不知道。假如它顺口答了 Django，我反而要检查两个项目是不是读到了同一份记录。

![同一用户切换到 Beta 项目后，当前记忆列表为空](/projects/recall-agent/beta.png)

*换项目后，先查当前有效的记忆。*

![本地工具执行读取，最终回答 UNKNOWN](/projects/recall-agent/no-fact.png)

*这次读取的答案是 UNKNOWN。*

## 旧版为什么会选 Flask

旧版在这个例子里把 Flask 排在了 FastAPI 前面。我去看检索结果，两条其实都找到了。哪怕把列表拉得再长，「上一个」依然没有着落。两个名字跟问题有多像，跟它们谁先谁后是两回事。

我把每个项目的「后端框架」当成一条会变化的记录。每次更新都多留一版。现在先找准问题指的是哪项配置，再沿着修改顺序取值。问「上一个」就从当前版本往前退一步。

![更新回执局部，显示 version 为 2，操作结果为 UPDATE](/projects/recall-agent/receipt.png)

*回看第一次改框架时的回执。它更新到了第二版。*

## 只存下了三个字母

还有个更隐蔽的错误。做故障测试时，我给写入工具传了 `API`。原话里明明写着 `FastAPI`，旧检查居然放行了。它只查候选值有没有出现在原话里，三个字母当然找得到。

现在我会先从原话里取出用户明确要换成的完整值，再核对[工具提交的参数](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/guard.py)。这也有代价。在一轮 [Qwen3-1.7B 本地测试](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/runs/R14/summary.json)里，21 次应该写入的操作，重试后仍有 4 次没写成。

我更愿意把这四次失败留在眼前。写漏了一条，当场就能补。把「API」当成框架存进去，可能要等下次聊天，才会发现助手怎么突然说起了胡话。
