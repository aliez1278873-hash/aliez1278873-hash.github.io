---
title: "VersionRAG · Searching two versions of the same docs"
description: "What replaces model_dump() when you port Pydantic V2 code back to V1? The official migration table runs in the opposite direction."
date: 2026-12-15
order: 2
category: project
repo: "https://github.com/aliez1278873-hash/VersionRAG"
topics: [retrieval, tools]
related: [recall-agent, pdf-translation]
---

## Reading a migration table backwards

The migration guide puts the old method on the left and the new one on the right. A search for either name finds the same row.

| V1 | V2 |
| --- | --- |
| `dict()` | `model_dump()` |

If you maintain an older service and have a V2 example in front of you, a left-to-right answer sends you the wrong way. This came up after the first evaluation.

I gave migration questions a separate path. The program determines the source and target versions, then returns a name and [the exact line in the guide](https://github.com/pydantic/pydantic/blob/df05e69a8a3fb37628a0e3a33518ca0425334bc9/docs/migration.md#L142). Whether the parameters transfer unchanged is a separate question. The revised router passed 12 additional direction checks.

## Asking the same question in Chinese

The corpus has 17 English documents from Pydantic 1.10.15 and 2.10.6. I built the search on RAGLite and paired 20 Chinese questions with their English equivalents.

With an English encoder, only seven pairs found evidence in both languages. I tried keeping the original question for multilingual search and looking up Chinese terms in a glossary for a second search. The rewrite preserves function and exception names. Combining the results raised the paired count to 17.

## What did the extra search cost?

On 60 answerable questions I measured how much of each question’s required evidence appeared in the top five chunks, then averaged the results.

| Search | Chinese (30) | English (30) |
| --- | ---: | ---: |
| Original query, English encoder | 36.67% | 88.33% |
| Glossary rewrite, English encoder | 80.00% | 88.33% |
| Rewrite and multilingual results combined | 75.00% | 80.00% |

The simpler rewrite won on this set. I kept the configuration chosen during development and published the comparison. When I change the weights I can check which passages drop out of the top five.

[Search implementation](https://github.com/aliez1278873-hash/VersionRAG/blob/main/phase3/search.py) · [Metrics by configuration](https://github.com/aliez1278873-hash/VersionRAG/blob/main/runs/007-eval/metrics.json)
