---
title: "Can RecallAgent remember the one before?"
description: "I changed a project's backend twice, opened a fresh session and asked about the framework in the middle."
date: 2026-12-15
order: 1
category: project
repo: "https://github.com/aliez1278873-hash/RecallAgent"
topics: [memory, tools, retrieval]
related: [version-rag, pdf-translation]
---

Telling an assistant that a project uses Flask is easy. The awkward part comes a few months later, when the code has changed. I want a new conversation to pick up where the current code stands. But if I'm tracking down an old bug, I might need to know what we used before.

I started with LangChain's memory-agent example and gave it a local SQLite store. I kept the tool arguments, the database receipt and the answer visible in the console. A confident “saved” tells me very little about what changed on disk.

## Three frameworks, four conversations

For this run I started with an empty database. In the first conversation under Alpha, I asked the assistant to remember that my backend framework was Flask. The output is quite long. Here are the first few lines, where the program has already separated “backend” and “framework” from the value I want to save.

![The ADD intent names the backend framework and the value Flask](/projects/recall-agent/first-write.png)

*Local terminal session. ADD is the proposed action. The write receipt comes later.*

In a second conversation I switched from Flask to FastAPI. In a third, I moved to Django. When I opened a fourth conversation I left all three names out of my questions.

![The current, previous and earliest framework answers are Django, FastAPI and Flask](/projects/recall-agent/thread.png)

*The /thread command shows the three exchanges together. I was particularly interested in the middle answer.*

Then I changed just the project, keeping the same user. In Beta, `/active` gave me an empty list. I asked which framework I used. If Django had turned up here, I'd have had to look into how the two projects shared a database.

![Switching to Beta and checking for active facts](/projects/recall-agent/beta.png)

*No active facts in Beta.*

![The read returns UNKNOWN](/projects/recall-agent/no-fact.png)

*The answer in the new project.*

## Where the middle answer went

In an earlier test, a similarity search ranked Flask above FastAPI for the question about the previous framework. Both were already in the results. A longer list wouldn't have helped me tell which change came first.

I now keep a sequence of revisions for each fact. Once the program knows I'm asking about the backend framework in Alpha, it can go back exactly one step from the current value.

![Detail of the update receipt showing version 2](/projects/recall-agent/receipt.png)

*The first change, to FastAPI, produced version two.*

## A three-letter mistake

In a fault test I passed `API` to the write tool. The original request said `FastAPI`. The old check let it through because those three letters did appear in the request.

Now I extract the full value the user asked for and check it against the [tool arguments](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/guard.py). The system still misses some writes. In one [local model run](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/runs/R14/summary.json), four of the 21 requested changes failed even after a retry.

I'd rather see those four failures while I'm still at the keyboard. If the database silently accepts “API” as a framework, it could be a while before I find out why the assistant keeps bringing it up.
