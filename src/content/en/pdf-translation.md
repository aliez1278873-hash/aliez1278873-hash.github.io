---
title: "A PDF reader for research papers"
description: "English on the left, Chinese on the right. One of the hardest bugs to reproduce was a button that kept blinking after the translation was finished."
date: 2026-12-15
order: 3
category: project
repo: "https://github.com/aliez1278873-hash/academic-translator"
topics: [pdf, testing]
related: [recall-agent, version-rag]
---

## Keeping the original in view

I read the translation first and go back to the original to check technical terms. The reader can translate a selection or show two pages side by side. Clicking a Chinese paragraph highlights its English source.

![An English sample page beside the local translation](/projects/reader.png)
*I ran a sample page through the local engine. It rendered “Model evaluation” as 示范评价, closer to “demonstration evaluation” than the intended 模型评估. A good reason to keep the original close.*

## More than 50,000 frames without a flicker

The expand button would come and go even when the whole paragraph fit. I had twelve recordings of this happening. The previous automated replay had observed more than 50,000 frames without catching it once.

I gave Codex the recordings and reproduction steps. We held the document, translation, zoom and viewport constant and logged the computed font size on each frame. The missing variable turned out to be a Windows animation preference.

With reduced motion enabled, a global style rule still applied a 0.01 ms transition. On one frame the reader set the font size to 17.22 pixels and immediately read back 15.49. It decided whether to collapse the paragraph using the old dimensions. A resize notification on the next frame started the process again.

## Changing one rule

I set the transition duration to zero in that mode and kept the minimum font size and overflow check in place. The twelve locations covered thirteen text blocks. In matched observations of roughly 0.55 seconds per block, total button visibility changes fell from 990 to zero.

For each motion preference I tested a first open, a restart with saved translations and a fresh translation after clearing the test cache. Across 78 observation windows of at least 30 seconds each, the button stayed stable. A deliberately long passage still expanded when clicked.

[Per-block results](https://github.com/aliez1278873-hash/academic-translator/blob/main/docs/display-check.csv) · [Layout code](https://github.com/aliez1278873-hash/academic-translator/blob/main/academic-translator/frontend/src/components/PdfViewer/TranslationPaper.tsx)
