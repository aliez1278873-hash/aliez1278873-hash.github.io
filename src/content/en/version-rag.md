---
title: "VersionRAG · Reading a migration table backwards"
description: "I had code written for the new version and needed to run it on the old one. The answer was on line 142, provided I read the table from right to left."
date: 2026-12-15
order: 2
category: project
repo: "https://github.com/aliez1278873-hash/VersionRAG"
topics: [retrieval, tools]
related: [recall-agent, pdf-translation]
---

Pydantic is a Python library for checking incoming data. Its second major version changed the names of some everyday operations, including the one that turns an object into a dictionary.

I wanted to be able to ask a question in Chinese, see which version the answer applied to, and jump straight to the original English passage. I built VersionRAG on RAGLite and indexed 17 documents from Pydantic 1.10.15 and 2.10.6.

## Going back to version one

I typed “I'm moving from V2 to V1. What should I change model_dump to?” Two lines in the output look very similar. One says `model_dump → dict`. The next one puts `dict()` first.

![The console maps model_dump to dict and includes the source row with dict first](/projects/version-rag/backward.png)

*Local terminal session. The selected line follows my question. The line underneath follows the source.*

Open [line 142 of the migration guide](https://github.com/pydantic/pydantic/blob/df05e69a8a3fb37628a0e3a33518ca0425334bc9/docs/migration.md#L142) and you'll see the old name on the left, the new one on the right. I kept the original row in the output so I can check the direction at a glance.

Next I asked about two names in a single upgrade question, `copy` and `turbo_delete`. I put the second one in to see what the tool would do with a name it couldn't find.

![VersionRAG maps copy to model_copy and marks turbo_delete as unresolved](/projects/version-rag/partial.png)

*Only one match. The last line tells me which name is still missing.*

## I'd like to see the example

For an error message, a table of names won't get me very far. I asked when V2 raises `json_type` and added `--sources` to see the passages the model read.

![A sourced answer in Chinese about the json_type error in version 2.10.6](/projects/version-rag/question.png)

*The number in brackets points to the first passage below the answer.*

The answer says that the type of the input can't be parsed as JSON. I still wanted an example. A few lines down, the documentation passes `None` to a field declared as `Json`. That would send me back to check the value my caller passed in before I went hunting for a stray comma in a string.

![An example from the retrieved documentation raises json_type for Model(x=None)](/projects/version-rag/none.png)

*Part of the first source, from the same run.*

## Restoring an old behavior

An early test asked how to restore V1's left-to-right union behavior after migrating to V2. The program thought the user wanted to move back to V1.

I split the decision into two questions. Which version will run the code? Which behavior does the user want to keep? A rename can go through a table lookup. A question about behavior needs evidence from the target version. The fix routed [12 separate test questions](https://github.com/aliez1278873-hash/VersionRAG/blob/main/acceptance/direction.json) correctly. I still have to evaluate the answers separately.

One result I'd like to follow up on came from the bilingual tests. Rewriting Chinese technical terms in English [found more of the annotated passages](https://github.com/aliez1278873-hash/VersionRAG/blob/main/runs/007-eval/metrics.json) than combining that search with a multilingual one. I'm curious which passages lost their place in the top five when I added the extra search.
