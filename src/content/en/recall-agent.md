---
title: "RecallAgent · Did the assistant actually save that?"
description: "The model acknowledges PostgreSQL. The project still uses SQLite. Following one proposed database change through RecallAgent shows what happens between a reply and a committed fact."
date: 2026-12-15
order: 2
category: project
repo: "https://github.com/aliez1278873-hash/RecallAgent"
cover: "projects/recall-agent/acknowledged.png"
topics: [memory, tools, retrieval]
related: [pdf-translation, version-rag]
---

Suppose a project runs on SQLite. In a planning discussion someone suggests trying MySQL next month. The next morning you ask your coding assistant for a database setup script. Which engine should it assume?

A proposal can sound remarkably like a decision when both sentences contain a perfectly good database name. An assistant that stores the latest name it hears can carry a misunderstanding into a completely different conversation. By the time the first SQL error shows up, the original discussion may be long gone.

RecallAgent is a local memory system for people working on more than one project over many conversations. It builds on LangChain’s memory-agent example. You still talk to the assistant in sentences. The console also lets you inspect how the program interpreted a request, what the model actually said, and what reached storage. This run used a local copy of Qwen3-1.7B.

![The program asks for clarification while the model acknowledges PostgreSQL in the same turn](/projects/recall-agent/acknowledged.png)

*The host says CLARIFY. A few lines down the model appears to confirm the change.*

## A suggestion, a correction and a mistaken premise

For this run the sample project is called Indexer. After following the [local setup instructions](https://github.com/aliez1278873-hash/RecallAgent/blob/main/README.en.md), I started a clean session and entered `/switch demo Indexer design`. Those three names identify the user, the project and the conversation thread. The operator supplies them. This is convenient for keeping local experiments apart. A shared service would have to establish the caller’s identity separately.

The first message was straightforward. “Remember my database engine is SQLite.” Once the write succeeds, `/active` shows the current settings for this project. Then the wording changes a little. “I might change my database engine to MySQL.” The program picks up `might` and puts the request on hold.

![The request mentioning MySQL and might is classified as HOLD](/projects/recall-agent/tentative.png)

*A possible change can be discussed without updating the record.*

Next comes the exchange in the opening screenshot. “Remember my database engine is PostgreSQL.” In a new project that would be a reasonable first entry. In Indexer, the same property already has a different value. Perhaps the user is correcting a mistake. Perhaps they are still in the wrong project.

The model volunteered a friendly acknowledgement. The list of tool calls was empty. The host returned `CLARIFY`. One quick way to resolve the discrepancy is to ask the database what it actually contains.

![The current database engine for the Indexer project is still SQLite](/projects/recall-agent/unchanged.png)

*The stored setting immediately after the acknowledgement. RecallAgent’s own storage also happens to use SQLite.*

The next request sounds precise. “Update my database engine from MySQL to PostgreSQL.” It specifies both ends of the change. The trouble is that MySQL was just an idea. Accepting this instruction would quietly discard evidence that the user and the program have different accounts of the project.

![The old value supplied in the request does not match the current record](/projects/recall-agent/mismatch.png)

*The old value acts as a condition on the update.*

## Carrying a decision into a release thread

This time the request explicitly changes SQLite to PostgreSQL. The model proposes a `Change` call with the subject, property and new value in separate fields. The host checks those arguments and submits a write. The two records below come from the same turn.

![The model proposes UPDATE for database engine with value PostgreSQL](/projects/recall-agent/proposal.png)

*The model describes the proposed change.*

![The storage receipt records UPDATE and version 2 for the same identifier](/projects/recall-agent/committed.png)

*Storage confirms a second version under the existing identifier.*

Now switch to the `release` thread. There is no discussion of database selection here. The question is simply “What is my database engine?” Leaving out every candidate name makes it possible to tell whether the new thread can draw on the change.

![A single question and the answer PostgreSQL in the release thread](/projects/recall-agent/answer.png)

*The release thread has just one exchange of its own.*

Back in `design`, the first entry is still visible with a `stale` flag. The suggestions and failed corrections are missing from this particular view. It provides a history of decisions that took effect. It would be a poor substitute for a transcript of the whole discussion.

![Design thread listing with the first write marked stale and the second valid](/projects/recall-agent/linked.png)

*An older decision remains available for inspection without being treated as current.*

## A value can occur in the sentence and still be wrong

One small test exposed a flaw in an earlier version. The request contained `FastAPI`. The tool received just `API`. The generic validator checked whether the normalized value appeared somewhere in the request. It did. The same test also accepts the second choice in a sentence like “Use A, not B.”

These were deliberately faulty tool calls. Keeping the original sentence fixed and varying the proposed arguments makes the failure reproducible. It separates the model’s ability to interpret language from the host’s ability to reject an incorrect operation. Waiting for a model to repeat exactly the same mistake makes it hard to compare two implementations.

Today the host derives a separate description of what the sentence permits. It recognizes a limited set of English and Chinese constructions. Alternatives, tentative language and missing subjects narrow what it will allow. The model still has to produce a real tool call. The [argument check](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/guard.py) compares the operation, subject, property and complete destination value against the permission derived from the request.

The cost shows up in an example about editors. The model correctly extracted Sublime Text but called the property `software` where the program expected `name`. The retry failed the same check. A perfectly legitimate request went unfulfilled.

In [the recorded evaluation](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/runs/R14/summary.json), 54 trials with deliberately faulty arguments produced no unintended database changes. With the real model, 17 of 21 intended changes succeeded. The first experiment measures how often a bad request slips through. The second gives a better idea of how often someone might have to repeat themselves.

## What if another thread writes first?

There is still a gap between reading the old setting and committing a new one. Imagine the design thread reads SQLite. While the model is generating its arguments, a release thread changes the configuration. The first request could match every word of the original instruction and still be out of date.

One solution would be to keep a write transaction open throughout inference. Other writers would have to wait for the model. RecallAgent records the project and global revision numbers at read time instead. Once the arguments are ready, it enters a short [write transaction](https://github.com/aliez1278873-hash/RecallAgent/blob/main/phase3/store.py) and compares those revisions and the target record’s version again.

That check is conservative. A change to a different setting in the same project can interrupt a pending update. For a personal tool this is a manageable trade. In a shared workspace I would want to measure how many retries were caused by unrelated edits.

## Forgetting the answers that used a fact

An earlier implementation cleared a project’s conversation records whenever a property changed. Updating a database could wipe out a discussion about an editor. The current implementation links a saved turn to the fact versions it used. An update can mark the affected turns as stale while leaving other conversations intact.

Deletion goes further. Removing just the current value would leave the release thread ready to repeat it. To finish this run I asked the assistant to forget the database engine and inspected both threads, the version history and the active records.

![The delete receipt is followed by empty versions, threads and active memory results](/projects/recall-agent/erase.png)

*This project had only discussed the database. All four checks returned empty lists. The previous terminal output was still visible.*

These checks tell us what the application can retrieve. They say nothing about independent copies in terminal scrollback, exported logs or backups.

The change I would make next is to the order of the output. Show “Indexer still uses SQLite. Change it to PostgreSQL?” first. Keep the raw model response available for debugging. A person should be able to decide what to say next without knowing what `CLARIFY` means.
