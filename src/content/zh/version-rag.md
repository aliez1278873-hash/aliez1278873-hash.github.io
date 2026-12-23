---
title: "VersionRAG · 把迁移表倒过来读"
description: "我拿着新版的代码，想把它改回旧版。文档第 142 行就有答案，可要是顺着表格从左往右读，恰好会改反。"
date: 2026-12-15
order: 2
category: project
repo: "https://github.com/aliez1278873-hash/VersionRAG"
topics: [retrieval, tools]
related: [recall-agent, pdf-translation]
---

在 Python 项目里，常用 Pydantic 来检查传进来的数据。它升到第二个大版本后，连把一个对象转成字典这样的小事，方法名都换了。

我想做个能边查边对照的工具。手头有一段新代码，旧项目跑不了，我想用中文问该改哪一行，然后顺手翻到英文文档，确认那句话到底适用于哪一版。我用 RAGLite 给两个版本的 17 份英文文档建了索引，做了这个可以在本地跑的问答工具。

## 先试一个倒着问的问题

我在终端输入「Pydantic V2 迁移到 V1，model_dump 怎么改？」结果里有两行很像，一行写着 `model_dump → dict`，另一行却把 `dict()` 放在前面。

![VersionRAG 反向迁移查询，答案将 model_dump 映射为 dict，下面保留了官方表格行和链接](/projects/version-rag/backward.png)

*本地终端实录。选中的一行按我的方向回答，下方保留了文档里的列顺序。*

点开[迁移表第 142 行](https://github.com/pydantic/pydantic/blob/df05e69a8a3fb37628a0e3a33518ca0425334bc9/docs/migration.md#L142)，左边是旧名字，右边是新名字。两行都对。我特意把原来的顺序也留下了，方便检查工具有没有把方向读反。

接着我把两个名字塞进同一句话里，问从 V1 换到 V2，`copy` 和 `turbo_delete` 分别怎么改。后面那个名字是我拿来试探它的。

![工具把 copy 映射到 model_copy，将 turbo_delete 单列为未找到映射](/projects/version-rag/partial.png)

*只查到 copy。另一个名字没有对应项，就把它留在「未找到映射」这一行。*

## 有时我更想看报错的那几行

查名字只需要一张表，查报错就不同了。这次我加上 `--sources`，问「V2 什么时候会报 json_type？」这样就能连同模型读过的原文一起看。

![用中文查询 json_type，终端给出候选解释、版本号和第一条引用](/projects/version-rag/question.png)

*方括号里的 1 对应下方的第一段候选原文。*

「输入值的类型无法解析为 JSON」这句话，我读了一遍还是想看例子。往下翻，文档给一个声明为 `Json` 的字段传了 `None`。看到这行，我会先去看调用方究竟给了什么值，再决定要不要查字符串里的逗号和引号。

![原文中的 Python 示例传入 None，捕获的错误类型为 json_type](/projects/version-rag/none.png)

*同一次运行的原文局部。这里是文档里的示例代码。*

## 恢复旧行为，要退回旧版本吗？

第一轮测试里，程序就栽在了这个「恢复」上。原题问，迁到 V2 之后，怎样让联合类型像 V1 那样从左到右匹配？程序却把目标定成了 V1。

我把「要用哪个版本」和「想保留哪种行为」拆开判断。对单纯改名的问题，先定方向，再查表。涉及行为的，得回到目标版本的说明里找证据。改完后另留的 [12 道方向题](https://github.com/aliez1278873-hash/VersionRAG/blob/main/acceptance/direction.json)都走对了分支，至于最终回答对不对，还得另看。

做中文检索时，我试过把「校验器」换成文档里的 `validator`，保留函数名和错误码，再去搜英文原文。在这批中英文问题上，这个简单的办法比再加一路多语言检索[找回了更多证据](https://github.com/aliez1278873-hash/VersionRAG/blob/main/runs/007-eval/metrics.json)。下次我想先挑出那些多搜了一遍反而丢掉的原文，看看谁挤走了它们。
