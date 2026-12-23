---
title: "VersionRAG · How much does one citation prove?"
description: "A Pydantic error has two triggers. The answer names both, but its citation covers only one. The original run shows where to look when retrieval, context and citations disagree."
date: 2026-12-15
order: 3
category: project
repo: "https://github.com/aliez1278873-hash/VersionRAG"
cover: "projects/version-rag/evidence.png"
topics: [retrieval, tools]
related: [pdf-translation, recall-agent]
---

Take a user account with a name that must stay fixed after registration. In Pydantic, one way to express that constraint is to declare the field with `frozen=True`. Assigning a new name will produce an error. What happens if the program tries to delete the name instead?

VersionRAG is a local documentation search and question answering tool for Python developers who work across Chinese issue reports, English documentation and projects on different releases. Ask about an error in a specific version and the terminal returns a proposed explanation, the documentation snapshot it consulted and links to the original lines.

The project builds on RAGLite and currently covers two Pydantic snapshots, 1.10.15 and 2.10.6. Even in that small collection, two similar exceptions can send someone looking in different parts of their code. Being able to follow the explanation back to an example is a large part of the tool’s value.

![Terminal response in Chinese citing the second passage while the first passage contains the full definition](/projects/version-rag/evidence.png)

*The answer cites [2]. The first candidate below it has the exact error name as its heading.*

## Check the two verbs separately

After [setting up the local index](https://github.com/aliez1278873-hash/VersionRAG/blob/main/README.en.md), I asked in Chinese when V2 raises `frozen_field`. Adding `--sources` prints the English passages sent to the model alongside the answer. Generation runs locally. There was no need to send any application code with the question.

The answer mentioned two operations, assignment and deletion. Its citation points to [the section on immutability](https://github.com/pydantic/pydantic/blob/df05e69a8a3fb37628a0e3a33518ca0425334bc9/docs/concepts/fields.md#L738-L766) in the fields guide. It explains that you cannot assign a new value after creating the model. In the example, a program tries to change a user’s name from John to Jane. That accounts for assignment. It leaves deletion open.

![The second source explains how the frozen parameter prevents reassignment](/projects/version-rag/assignment.png)

*The beginning of candidate [2]. Look for a statement about deleting a field.*

The first candidate is [the error reference itself](https://github.com/pydantic/pydantic/blob/df05e69a8a3fb37628a0e3a33518ca0425334bc9/docs/errors/validation_errors.md#L804-L829). Beneath a single model definition are two short examples. One assigns a value to `model.x`. The other runs `del model.x`. Both handlers print the same error type.

![The reference catches frozen_field after both reassignment and deletion](/projects/version-rag/deletion.png)

*The second try block resolves the question about deletion.*

This gives a more precise account of the result. **Both parts of the answer were supported somewhere in the input. Only one was supported by the passage the answer cited.** Anyone following just that link would have to search again.

I then asked in English which two operations trigger the error. The model named both sources. The language and the specificity of the question changed together. This makes the two outputs an interesting comparison, but it tells us very little about which language works better overall.

![The English answer refers to the error reference and the fields guide](/projects/version-rag/english.png)

*This time the citations lead directly to the example with deletion.*

## One word changes where to look

A second error, `frozen_instance`, points to a different setting. Start with the configuration of the whole model. Its instances can reject changes even when there is no frozen declaration on the individual field. For someone debugging an application, the difference can change which file to open next.

![The frozen_instance query points to the configuration of the whole model](/projects/version-rag/instance.png)

*Both errors involve assignment. This one puts model configuration in the foreground.*

Next I removed the error code and asked in Chinese how to freeze a single field using `Field` in V2. This is closer to the question one might ask before writing the code. The program declined to give a verified answer. A working example had been visible just moments before. The first result for the new question concerned the computed field decorator.

![The system declines to answer a plain language question about freezing a field](/projects/version-rag/miss.png)

*A failed answer establishes little about what the full collection contains.*

These two failures deserve different investigations. In the first run, the right example reached the model and failed to appear in the citation. In the last run, it makes sense to examine what the search returned and exactly which lines survived the preparation of the prompt. The final sentence alone cannot tell us which component needs work.

## Which parts of a Chinese query should survive translation?

An underscore can be more distinctive than a sentence of background information. Translating `frozen_field` into ordinary Chinese makes the question easy to read but removes the exact string that appears in the error manual. At the other extreme, a Chinese request with no name at all gives an English search engine very few words to work with.

VersionRAG keeps the original query for a multilingual search. It also builds a shorter query for the English manuals, substituting known technical terms from a glossary while preserving identifiers, numbers and error codes. Both paths look at matching terms and similarity in meaning. Since the scores use different scales, [the merger](https://github.com/aliez1278873-hash/VersionRAG/blob/main/phase3/search.py) works with positions in the ranked lists and accounts for exact identifiers.

An extra search can also push a useful passage out of the first five. The evaluation marks the lines needed for each question, measures the fraction found in those five results and averages that fraction across questions. On [one held-out set](https://github.com/aliez1278873-hash/VersionRAG/blob/main/runs/007-eval/metrics.json), the default strategy raised Chinese recall from 36.7% with the English baseline to 75%. English recall fell from 88.3% to 80%.

The simpler glossary and English retrieval combination actually did better overall on this set. The default had been chosen on development questions before these results were available. Switching to the winner now and quoting the same figures as a fresh evaluation would leave us guessing how well the change travels to another set of questions.

## A result can lose its example on the way to the model

A retrieved section often begins with a general explanation. The few lines that distinguish two exceptions might be near the end. Keeping the beginning of each result can easily cost a line like `del model.x`. The search log will still show the right file.

The [context builder](https://github.com/aliez1278873-hash/VersionRAG/blob/main/phase3/windows.py) identifies paragraph boundaries and complete fenced code blocks, finds the part closest to the question, then tries to include a nearby heading or explanation. An oversized block may be skipped. That costs some coverage, but it avoids leaving the model to guess how a cut-off exception handler ends.

To isolate the effect, one experiment kept the ranking fixed. Of 52 marked passages already retrieved, keeping the first 320 characters per chunk preserved 25. A window built around matching content [retained all 52 in that run](https://github.com/aliez1278873-hash/VersionRAG/blob/main/runs/008-context/metrics.json). There were 70 marked passages in total. The other 18 never made it into the retrieved set.

## When two versions still give only half an answer

The last question asks whether an attribute annotated with `ClassVar` becomes an instance field in both V1 and V2. Search produced material from both releases. Look closely at the section titles. One covers generic models. The other specifically discusses class variables.

![A cross-version comparison is declined with Generic Models first in the list](/projects/version-rag/classvar.png)

*A V1 source is present. Its version alone cannot establish what V1 does.*

![The V2 source explicitly says class variables do not become fields on model instances](/projects/version-rag/excluded.png)

*This passage settles the V2 side of the comparison.*

The program checks that citation numbers resolve to original text, that the versions match and that the cited passages are related to the results. The opening example shows how a verb can go unsupported even when those checks pass.

The next experiment I would try is to check each claim in a sentence separately. Give assignment and deletion their own evidence. Do the same for V1 and V2. Show the example for the part we can establish, then name the specific part still in doubt. That would save the reader from starting over with five passages of English.
