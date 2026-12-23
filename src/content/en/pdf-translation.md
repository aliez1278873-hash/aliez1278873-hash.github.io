---
title: "One click back to the original paper"
description: "The local translator turned “Model evaluation” into something closer to “demonstration assessment.” I left that heading in the screenshot."
date: 2026-12-15
order: 3
category: project
repo: "https://github.com/aliez1278873-hash/academic-translator"
topics: [pdf, testing]
related: [recall-agent, version-rag]
---

Sometimes a single sentence stops me halfway through an English paper. If I switch the entire page to Chinese, I have to find my place all over again when I'm ready to go back. In an experiments section, I have the opposite problem. Translating a few lines at a time makes it hard to follow a comparison across paragraphs.

I built two ways to read inside my PDF reader. For these screenshots I used a one-page sample on image classification and ran OPUS-MT locally.

## A sentence or a page

I selected the two sentences in the abstract and clicked Translate. I can open the original inside the little translation window. Here I wanted to see whether “the same set of images” had kept the word “same.” Once I've checked, I can close the window and carry on reading.

![The local translation window shows both the original sentences and the Chinese translation](/projects/pdf-translation/excerpt.png)

*The expanded view keeps the English and Chinese in the same window.*

For the whole experiment, I use the translation control in the left sidebar. The English stays on the left. Chinese paragraphs occupy roughly the same positions on the right, so I know where to look for the last section.

![The reading app showing the English sample and a Chinese translation side by side](/projects/pdf-translation/spread.png)

*The same sample in parallel view. Take a look at the last heading.*

What could “demonstration assessment” mean here? I clicked the Chinese heading. A brief outline appeared around `Model evaluation` on the left. The paragraph compares two models on the same test set. I'd translate that heading as 模型评估.

![A green outline locates Model evaluation after a click on the translated heading](/projects/pdf-translation/focus.png)

*The outline fades. My place on the page stays put.*

I like having that small interaction handy even when the translation reads well. A negative, a measurement or several methods in the same sentence is usually enough to send me back for a second look.

## A button that kept coming back

Some translations are longer than the space available. I added a control to expand those paragraphs. During testing it started flashing on passages that should have fit. Even a heading wrapped onto a second line.

I recorded 12 clips. An earlier automated check had watched more than 50,000 frames without catching it once. I gave Codex the recordings and steps to reproduce it. We held the translation, window and zoom steady, compared the requested and measured font sizes frame by frame, and eventually tried changing the motion preference.

![Old build showing the expand control and a heading straddling the horizontal rule](/projects/pdf-translation/before-1.png)

*Before. The last two characters slip below the rule.*

![The same test case with the full title on one line](/projects/pdf-translation/after-1.png)

*After. Both frames use fixed test text, including a placeholder.*

## A hundredth of a millisecond

Oddly enough, reduced motion still left a CSS transition that long. In one frame the code set the size to 17.22 pixels and read back 15.49. When the text caught up, the size change triggered another measurement. The button kept appearing and disappearing.

Setting the transition to zero brought the total across 13 blocks [from 990 toggles to zero](https://github.com/aliez1278873-hash/academic-translator/blob/main/docs/display-check.csv) in the same short replay. I left the minimum font size and folding rules alone.

For the last check I found a paragraph that really was too long. This time I wanted to see the button stay on the page, click it, and read the last sentence.
