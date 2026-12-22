---
title: "科研文献 PDF 精读工具"
description: "左边看英文原文，右边读中文。做这个阅读器时，最费劲的一次排查是弄清楚「展开全文」为什么一直闪。"
date: 2026-12-15
order: 3
category: project
repo: "https://github.com/aliez1278873-hash/academic-translator"
topics: [pdf, testing]
related: [recall-agent, version-rag]
---

## 原文留在左边

读论文碰到一句难懂的话，我会先看译文，再回到原文里核对术语。这个阅读器可以只翻译选中的一句，也可以把两页并排放。点右边的中文段落，左边会标出对应的英文。

![图像分类样例的英文原文与中文译文](/projects/reader.png)
*用自制样例跑了一次本地翻译。最后一个小标题 Model evaluation 被译成了「示范评价」，这里应该是「模型评估」。这也是我保留原文对照的原因。*

## 五万多帧都没看到的闪动

有些段落明明放得下，右下角却一会儿出现「展开全文」，一会儿又消失。我录了 12 段视频。上一轮自动化检查已经观察过五万多帧，记录里一次也没有。

我把录屏和操作步骤交给 Codex，要求它固定论文、译文、缩放和窗口，记录每一帧实际读到的字号。后来把 Windows 的动画设置也加进了对照。

在「减少动画」模式下，样式表给所有元素留了 0.01 毫秒的过渡。有一帧刚把字号写成 17.22 像素，读回来却是 15.49。程序拿旧尺寸判断该不该折叠，下一帧收到尺寸变化通知，又从头算了一次。

## 只改一处，再看一遍

把这一条过渡时间改成零，保持最低字号和折叠判断不动。12 处问题里有一处涉及两个文本块，总共观察了 13 块。每块取大约 0.55 秒，同一批译文的按钮切换次数合计从 990 次降到 0 次。

接着测首次打开、重启后再打开和清缓存重算，两种动画偏好各跑一轮。78 个观测窗口里，每个至少看 30 秒，没再看到反复切换。另用一段放不下的长译文确认，按钮仍能正常展开。

[逐块对照数据](https://github.com/aliez1278873-hash/academic-translator/blob/main/docs/display-check.csv) · [阅读器排版代码](https://github.com/aliez1278873-hash/academic-translator/blob/main/academic-translator/frontend/src/components/PdfViewer/TranslationPaper.tsx)
