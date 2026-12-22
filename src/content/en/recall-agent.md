---
title: "RecallAgent · Memory across sessions"
description: "The project went from Flask to FastAPI to Django. When I asked which framework came immediately before Django, Flask came up first."
date: 2026-12-15
order: 1
category: project
repo: "https://github.com/aliez1278873-hash/RecallAgent"
topics: [memory, tools, retrieval]
related: [version-rag, pdf-translation]
---

## What does “previous” mean?

I wrote the three facts in chronological order, opened another session and asked for the previous framework. Similarity search gave Flask a score of 0.699 and FastAPI 0.685. Both were in the results. Asking for more candidates would have done little to fix their order.

The reader now identifies the project and the field first. It can then step back through the versions of that field.

| Question | Expected value |
| --- | --- |
| What do we use now? | Django |
| What came before it? | FastAPI |
| What did we start with? | Flask |

I started with LangChain’s memory-agent example and added SQLite storage. Changing the backend invalidates the turns that relied on the old framework. It leaves the conversation about the editor alone.

## Did the write happen?

One tool call tried to save API as the framework. The original check let it through because the string API appears inside FastAPI.

The program now extracts the intended value from the user’s words independently and checks the proposed arguments against it. I can inspect the arguments, database receipt and version history in the terminal. When an answer is wrong, the receipt tells me whether to start with storage or retrieval.

## Two separate tests

With the database held fixed, I checked which facts reached the model. The previous approach returned exactly the required evidence on 69 of 87 reads. The new one got all 87. Putting more similar facts in each project exposed another 48 misses in 423 reads.

Then I let Qwen3-1.7B call the tools. Of 21 intended writes, 10 had correct arguments on the first attempt. Validation, normalization and a bounded retry brought successful writes to 17. With reads and writes together, [24 of 29 cases passed](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/runs/R14/summary.json).

[Argument checks](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/guard.py) · [Individual results](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/runs/R14/live-cases.json)
