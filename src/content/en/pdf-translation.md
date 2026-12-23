---
title: "The PDF reader · Keeping notes and translations in place"
description: "A note beside the Transformer diagram and a table spanning two columns in the ResNet paper call for different treatment. Some words need translation. Others need to stay exactly where they are."
date: 2026-12-15
order: 1
category: project
repo: "https://github.com/aliez1278873-hash/academic-translator"
cover: "projects/pdf-translation/regular.png"
topics: [pdf, testing]
related: [recall-agent, version-rag]
---

On page three of the Transformer paper, the decoder on the right has one more attention layer than the encoder on the left. A pair of lines leaves the encoder, loops across the diagram and enters that middle layer. A little further on, the paper introduces Q, K and V. By the time those symbols make sense, it is worth going back to trace the two lines again.

This PDF reader is for people who move between methods, diagrams and experiments in English papers and come back days later to check a detail. It brings selection translation, notes and a parallel reading view into one workspace. The two reading sessions here use the local browser build of [the public project](https://github.com/aliez1278873-hash/academic-translator/blob/main/README.en.md), which shares its reader with the desktop application. The Chinese text comes from a local OPUS-MT model.

![The single-page reader displays the Transformer architecture on page three](/projects/pdf-translation/overview.png)

*Vaswani et al., Attention Is All You Need, page 3. At this scale the diagram and its explanation fit together.*

## Leave a question beside the figure

Open the PDF and enter 3 in the page control. The short paragraph under the figure explains which half shows which component. Drag to the word `respectively` on the third line. A small set of controls appears by the selection, close enough to translate the passage, choose a highlight colour or start a note without leaving the text.

![Three lines selected below Figure 1 with translation, highlighting and note controls](/projects/pdf-translation/selection.png)

*The sentence connects the two sides of the diagram. Selecting one line would lose the connection.*

I tried a translation first. The floating window retains the beginning of the selection, its page and the name of the model. The offline model rendered Transformer as “变形器” and self-attention as “自留心”. A reader familiar with the usual Chinese term for self-attention would have trouble recognizing that second phrase. Both the diagram and the English sentence remain above the window, so it takes very little effort to check what went wrong.

![An offline translation window beneath the English paragraph and the original diagram](/projects/pdf-translation/meaning.png)

*The model’s actual wording. The English labels in the diagram remain in view.*

After closing the window I selected the passage again and wrote down the question that made me pause. The note names the two incoming lines and the next page to check. That is enough to recover the reason for stopping, even if the answer comes much later.

![A note about the two inputs from the encoder and the symbols to check on page four](/projects/pdf-translation/annotation.png)

*The editor keeps an excerpt of the passage beside the unfinished thought.*

Saving the note gives the space back to the page. The passage gains a pale grey background and a small icon beside its first line. I turned to page four, zoomed in on scaled dot-product attention and returned to page three. The icon opened the two lines I had written. The note also survived a refresh and a new import of the same file.

![A small margin icon and grey shading mark three lines beneath Figure 1](/projects/pdf-translation/pin.png)

*The note takes no space from the sentence or the section below.*

## Reading both a network and its description

The second paper is *Deep Residual Learning for Image Recognition* by He and colleagues. On page four, three networks occupy the left column. The right column continues into implementation and experiments. Stopping for a translation every few words makes it surprisingly easy to forget whether a passage describes the plain network in the middle or the residual one on the right.

Opening the full-text translation view fits two sheets across the reader. The English page stays on the left. The Chinese passages occupy corresponding regions of the sheet on the right. Each sheet still has the two columns of the original paper. Following a row across the two diagrams makes it easy to check whether the shortcut connections are still where they belong.

![Page four of Deep Residual Learning for Image Recognition beside its translated counterpart](/projects/pdf-translation/regular.png)

*The output sizes to the left of Figure 3 are tiny. Open the image to compare them with the convolution groups.*

A small detail shows why the two pages belong together. The caption gives the computational cost of VGG-19 as `19.6 billion FLOPs`. The translation introduced the Chinese word for francs. Clicking the translated caption outlines its English counterpart, making it possible to verify the original unit right there.

![The original caption is outlined after a click on the Chinese caption. The original unit is FLOPs](/projects/pdf-translation/figure.png)

*The numbers inside the figure kept their positions. The unit outside it was mistranslated.*

On page five a table spans both columns above a pair of plots. It is possible to follow the headings for the 18-layer and 34-layer networks, then look down at the curves. The table and the legends retain their original text. The explanations below them have translations.

![Table 1 and the plots of Figure 4 on page five in English and in the parallel view](/projects/pdf-translation/numbers.png)

*One table occupies the full row. The two plots share the next one. Their descriptions need room of their own.*

## Why a single highlight can break into pieces

Back on page four of the Transformer paper, the description of dot-product attention includes subscripts, spaces and a square root. A reader sees a line of text. The PDF text layer can expose dozens of pieces. Painting each piece separately leaves white gaps between words. Drawing one large rectangle around the whole selection would fill the empty space to the right of the last word.

There is a less obvious issue with browser selection geometry. The rectangles returned for an entire range can include a page container or a canvas. Saving those bounds can turn a small highlight into a page-sized one. The [selection code](https://github.com/aliez1278873-hash/academic-translator/blob/main/academic-translator/frontend/src/services/readingMarks.ts) measures just the selected fragments of text nodes, clips them to the page and stores their positions as fractions of its width and height.

![A continuous yellow highlight ends at the last word of the paragraph](/projects/pdf-translation/underlined.png)

*The highlight stops at “values” on the final line.*

![After zooming in, the highlight stays attached to the same lines](/projects/pdf-translation/larger.png)

*The same mark as the displayed page width changes from 908 to 1,000 pixels.*

When painting the mark again, the reader compares the vertical centres and horizontal gap of neighbouring fragments. Pieces on the same line can be joined across an ordinary word space. The tolerance scales with the height of the text. Keeping a limit also helps prevent a stroke from reaching across the gutter into the next column.

Notes reuse this geometry. The reader checks for nearby text before placing an icon beside the first line. If several notes compete for the same space they can share an entry point. An icon saves very little room if it covers the next word someone needs to read.

## A diagram often extends beyond its frame

In an earlier build an “Expand” button appeared by the output sizes of the ResNet diagram. In a PDF those small labels can be independent text objects, just as accessible to the text extractor as a paragraph. Translating them produces Chinese text in a space meant for a few digits. A button then appears to deal with the overflow.

Enlarging the protected rectangle around the diagram would also sweep up the caption along its lower edge. The [figure detector](https://github.com/aliez1278873-hash/academic-translator/blob/main/academic-translator/frontend/src/services/figureRegions.ts) considers nodes, connectors, repeated boxes in columns and peripheral labels together. It sets aside the text belonging to the drawing before classifying the sentences around it.

The table header on page five has a different problem. A heading that spans several columns has no single cell edge to line up with. The [table detector](https://github.com/aliez1278873-hash/academic-translator/blob/main/academic-translator/frontend/src/services/tableRegions.ts) groups horizontal rules with similar endpoints and looks for text on a shared baseline inside that footprint. Recognizing a header row avoids having to assign every word to one narrow cell.

In the regression run, neither the output labels nor the header had an obstructing button. The checks compared the pixels and looked for controls drawn over them. The underlying image can be perfectly preserved and still be obscured by a button in a separate layer.

## Returning to the previous page

In one run I went from page four of ResNet to page five, waited for the layout to settle and went back. The translation request counter stayed at 46. That total includes earlier work in the session. The observation establishes that this return trip added no requests. Changes to the model, surrounding context or original passage can invalidate a previous translation.

The more pressing problem is still the francs in the caption. The link between the pages makes the mistake easy to investigate once someone notices it. A useful next experiment would check numbers together with their units, finding each pair in the source and flagging units that disappear or change meaning. For an experimental result, getting that pair right can matter more than polishing the whole sentence.
