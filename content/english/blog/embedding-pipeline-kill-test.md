---
title: "We Killed an Embedding Pipeline at Every Step on RabbitMQ, Temporal and JobRunr: What We Paid For Twice"
description: "We ran one AI pipeline on RabbitMQ, Temporal and JobRunr, killed the workers in the middle of a run, and counted every model call we had to pay for twice."
keywords: ["long-running ai jobs", "embedding pipeline", "resume embedding job after crash", "reindexing", "document enrichment", "at-least-once", "idempotent", "rabbitmq", "temporal", "durable jobs", "progress ledger"]
images:
  - /blog/embedding-pipeline-kill-test.webp
image: /blog/embedding-pipeline-kill-test.webp
date: 2026-11-17T10:00:00+01:00
author: "Nicholas D'hondt"
draft: true
tags:
  - blog
  - ai
  - durable jobs
  - architecture
---


A reindex dies at 73 percent. Nobody knows how far it really got. The restart begins near the top, and the invoice ends up above the estimate. This article is about what happens when a long-running AI job is interrupted: what you get back after a crash, and what you pay for twice. It gives you six decisions to make before the first call to the model. We then tested those decisions by killing the workers of one pipeline on RabbitMQ, Temporal and JobRunr.

> **If you only read this box.**
>
> - Every step of a long AI run has to pass three tests: **safe twice, paid once, same answer**.
> - We killed workers in the middle of a run. Designs that save progress once per chunk of 100 documents paid again for 1,600 embedding inputs and 1,200 to 1,430 generations on every kill. Designs that save progress after every provider call paid again for 7 to 16. How small the unit of work is mattered more than the tool or the ledger.
> - After a worker died, its work waited 2 seconds on RabbitMQ, 21 on Temporal and 80 on JobRunr before another worker picked it up. Those are the defaults, and every tool has a setting for it.
> - Two other failures broke every design that had no ledger: the provider switching the model behind an alias, and documents the model always rejects. Two small checks fixed both: compare the model name in every response, and stop retrying after a 400 error.

We build JobRunr, a background job library for Java, so we are not neutral. Before the test we believed that the ledger (a table that records the progress of every document) mattered most and that the tool came second. The test showed we were partly wrong. Every command and raw result is in [a public repository](https://github.com/iNicholasBE/embedding-kill-test), and JobRunr's own guarantees are listed at the end. The article is about runs that have an end, such as a re-embedding, a reindex or an enrichment backfill.

## 1. Interruption is the normal path

A long run gets interrupted many times. Take a four-day backfill on Kubernetes. With five deploys a day, a couple of node drains, one provider incident and one restart of the broker or the database, it is interrupted at least twenty times. The cost of one interruption is a simple multiplication:

**wasted spend per interruption = units in flight x cost of replaying one unit**

In our test one kill made us pay again for the provider calls of about 1,430 documents. On a run of six million documents that is under 0.03 percent per kill, so kills alone do not explain a large overrun. When a reindex comes in 40 percent over its estimate, look for one of two causes: the run restarted from near the top because nothing recorded how far it got, or a poison document kept being retried.

## 2. At-least-once does not say when

At-least-once means the work will run again after a failure. It does not say how soon. Every tool has a setting for how long a dead worker goes unnoticed, and the answer also depends on how the worker died. A killed process, a node that disappears and a worker that hangs each have their own timeout.

We measured a killed process: 2.3 seconds on RabbitMQ, 21 on Temporal, 77 to 80 on JobRunr at its defaults and 28 to 30 at a 5-second poll interval. Write that number in your architecture decision record, next to the setting that controls it.

{{< accordion "The setting and its default per tool: RabbitMQ, SQS, Kafka, JobRunr, Temporal" >}}

| Shape | Worker process dies | Node or network disappears | Worker hangs, still connected | Setting and default |
|---|---|---|---|---|
| **RabbitMQ** | At once: the connection closes and unacknowledged deliveries are requeued | After two to three [heartbeat timeouts](https://www.rabbitmq.com/docs/heartbeats) without traffic: 60 s proposed by the server, clients may negotiate lower (Go's amqp091 asks for 10 s, and we measured 27 s, once 39 s) | The client library heartbeats from its own thread, so a hung handler looks alive until [`consumer_timeout`](https://www.rabbitmq.com/docs/consumers#acknowledgement-timeout) (30 minutes) cancels the consumer and returns its deliveries. From 4.3 on quorum queues only, so on a classic queue nothing takes the work away | Heartbeat and delivery acknowledgement timeout |
| **SQS** | When the [visibility timeout](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html) runs out: no connection to drop | Same | Same | Visibility timeout, 30 s default, at most 12 h counted from the first receive |
| **Kafka** | `session.timeout.ms`, 45 s | Same | `max.poll.interval.ms`, 5 minutes, then the partitions are reassigned ([consumer configs](https://kafka.apache.org/44/configuration/consumer-configs/)) | Session timeout and poll interval |
| **Job library on your database** (JobRunr here) | When the server's heartbeats stop and the master's next orphan check runs: a multiple of the [poll interval]({{< ref "documentation/deployment.md" >}}), then the retry back-off | Same | Not by the server heartbeat, which a live process keeps sending. JobRunr Pro has [job time-outs]({{< ref "documentation/executor/pro/job-timeout" >}}) | Poll interval 15 s, server timeout 4 poll intervals |
| **Temporal** | The activity [heartbeat timeout](https://docs.temporal.io/encyclopedia/detecting-activity-failures), or the full start-to-close timeout if the activity sends no heartbeats | Same | Heartbeat timeout, if the hung code stops heartbeating | Heartbeat timeout (no default), start-to-close timeout |

What a slow detection costs depends on what bounds the run. When concurrency bounds it, as in our test, the dead worker's units sit idle until someone notices and the run gets longer: three kills added 20 seconds to a 56-second run on RabbitMQ and 60 to 80 on JobRunr. When the provider's rate limit bounds it, the live workers keep spending the budget, and a slow detection only adds a tail of at most one detection window per interruption. Write that number in your architecture decision record, next to the setting that controls it. For JobRunr that is the poll interval, because the server timeout is four of them.

{{< /accordion >}}

## 3. Six decisions, made once for every pipeline

The six decisions below all sit somewhere in this picture. The tool that hands out the work can be a queue, a job library or a workflow engine. Whichever you pick, you build three parts yourself: the ledger, the sink (the vector index or database the results go into) and the rate budget.

```mermaid
flowchart LR
    SRC[(Source documents)] --> DISP[Queue, job library or workflow engine]
    DISP --> W1[Worker]
    DISP --> W2[Worker]
    W1 -->|one request per unit| PROV[Model provider<br/>bills every call]
    W2 --> PROV
    W1 <-->|claim, store, mark| LED[(Progress ledger<br/>one row per document and stage)]
    W2 <--> LED
    LED -->|written from the stored answer| SINK[(Vector index and enrichment store)]
    BUD[Rate budget<br/>shared by all workers] -.-> W1
    BUD -.-> W2
    LED --> PQ[Progress query:<br/>how far, what failed, what it cost]
```

Every step of the pipeline has to pass three tests.

- **Safe twice**: running the step a second time leaves the same result. Classic batch jobs already needed this: [idempotent](/en/blog/idempotence-in-java-job-scheduling/) writes on ids that are always the same for the same document.
- **Paid once**: if we already paid for an answer, we do not pay for it again.
- **Same answer**: a replay reads the stored answer and does not ask the model again.

Same answer is the one teams discover last. A model does not give the same answer twice: a summary comes back worded differently, and a borderline classification can flip. In our kill runs without a ledger, 65 to 70 documents per kill got a different label the second time than in the first answer we had paid for. If you want a new answer on purpose, change the prompt version or invalidate the rows explicitly. A retry should never produce one.

### Decision 1: one job per provider request, one ledger row per document

A job is one request to the provider. For embeddings that is one batched request with N inputs. A ledger row is one document. When a request fails, only the inputs whose rows are not done are sent again. If the unit is small enough to rerun cheaply, you need no other checkpoint.

{{< accordion "Sizing the unit: timeouts, job counts and why 100 inputs per request" >}}

A job is one provider request; for embeddings that is one batched request of N inputs. It finishes inside the shortest timeout in its path: the pod's termination grace period, the broker's acknowledgement timeout, the provider's request timeout. A ledger row is one document, or one chunk of a document. A failed request redoes only the inputs whose rows are not done.

That is also our position on checkpointing: make units small enough that rerunning one is the checkpoint, and give an enrichment that loops over sub-calls a row per sub-call. Six million documents at 100 inputs per embeddings request is 60,000 jobs. Enrichment with one generation per document is six million, which is a reason to send it through a provider batch (decision 5). Count text chunks rather than documents, though: a multi-page PDF is dozens of rows. Why 100 inputs and not the provider's maximum (OpenAI's [embeddings endpoint](https://developers.openai.com/api/reference/resources/embeddings) takes 2,048 inputs and 300,000 tokens per request): the tokens-per-minute budget, and the cost of replaying one request.

{{< /accordion >}}

### Decision 2: the ledger, including the parts that race

The ledger has one row per document and per stage. Its key contains everything that changes the answer: the content hash, the chunker, the provider, the dated model name and the prompt version. Every unit of work goes through the same five steps, which are claim, call, store, sink and mark:

```mermaid
flowchart LR
    C[Claim<br/>lease the row] -->|gap 1<br/>nothing paid| P[Call<br/>the provider bills]
    P -->|gap 2<br/>paid, answer only in memory| S[Store<br/>answer on the ledger row]
    S -->|gap 3<br/>index not written| K[Sink<br/>upsert into the index]
    K -->|gap 4<br/>row not done| M[Mark done]
    style P fill:#7c34e0,color:#fff
```

Only a crash in gap 2 has to pay again, because the answer was paid for and never written down.

{{< accordion "The ledger table from the repository (SQL)" >}}

```sql
CREATE TABLE ledger (
    run_id           text        NOT NULL,
    doc_id           bigint      NOT NULL,
    stage            text        NOT NULL,              -- 'embed' | 'enrich'
    content_hash     text        NOT NULL,
    chunker_version  text        NOT NULL,
    provider         text        NOT NULL,
    model            text        NOT NULL,              -- the dated model, never an alias
    prompt_version   text        NOT NULL DEFAULT '',
    dimensions       int,
    state            text        NOT NULL DEFAULT 'pending',  -- pending | stored | done | failed
    lease_owner      text,
    lease_expires_at timestamptz,
    attempts         int         NOT NULL DEFAULT 0,
    last_error_class text,
    tokens_in        int,
    tokens_out       int,
    cost_usd         numeric(12,8),
    out_embedding    vector(256),
    out_label        text,
    out_summary      text,
    job_id           text,
    created_at       timestamptz NOT NULL DEFAULT now(),
    updated_at       timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (run_id, doc_id, stage, content_hash, chunker_version, provider, model, prompt_version)
);
CREATE INDEX ledger_work ON ledger (run_id, stage, doc_id) WHERE state IN ('pending', 'stored');
```

{{< /accordion >}}

{{< accordion "What a crash leaves behind in each gap" >}}

| Crash between | What is left behind | What the replay does | Which test protects it |
|---|---|---|---|
| claim and call | A row with a lease, nothing paid | Waits for the owner to be declared dead, then calls | Safe twice |
| call and store | A paid answer that exists only in the dead process | Calls again and pays again. Nothing can prevent it, because the answer was never written | None: this is the floor |
| store and sink | The answer on the ledger row, the index not written | Writes the index from the row. No call | Paid once, same answer |
| sink and mark | The index written, the row not done | Writes the same row again from the ledger. No call | Safe twice |

In our test pgvector sits in the same Postgres as the ledger, so store, sink and mark could be one transaction and two of these gaps would disappear. We kept them separate on purpose, because most teams sink to another store such as Elasticsearch, OpenSearch or Qdrant.

{{< /accordion >}}

{{< accordion "Claiming, leases and stages" >}}

The key holds everything that changes the answer: the content, the chunker, the provider, the dated model and the prompt version. When the hash at run time differs from the row's, the worker writes a row under the new key and marks the old one superseded, so the progress query counts the current version. Any language claims rows the same way, because it is SQL.

**Claiming** is the usual lease. What section 5 taught us is that the lease is also your failure detector. Tie it to worker liveness with a heartbeat row per process, and keep a long expiry only as the backstop for a thread that hangs inside a live process. Every later write is conditional on still holding the lease, and the sink is written from the stored row, so a worker that wakes up after losing its rows either stops or writes the same answer again. On a queue, acknowledge after the row is marked done, so a redelivery finds the row done and costs nothing. Rows that are not done and hold no live lease go back into work, which covers a message dropped at the delivery limit or a purged queue.

**Stages.** Embedding and enrichment are separate rows. A downstream row is keyed on the hash of the upstream output, so a model change invalidates only what depends on it.

{{< /accordion >}}

**The progress query.** This is the query for the person who has to answer "how far are we":

```sql
SELECT stage, state, last_error_class, count(*), sum(cost_usd), max(updated_at)
FROM ledger WHERE run_id = $1 GROUP BY 1, 2, 3;
```

```
 stage  | state  | last_error_class | count |    sum     |          max
--------+--------+------------------+-------+------------+------------------------
 embed  | done   |                  | 10000 | 0.09030200 | 2026-11-10 12:14:10+00
 enrich | done   |                  |  9900 | 0.85348200 | 2026-11-10 12:14:24+00
 enrich | failed | poison_input     |   100 |            | 2026-11-10 12:14:16+00
```

It shows how far the run is, what failed and why, what it has cost so far and, from the rate since the start, when it will finish. The output above is real and comes from the RabbitMQ poison run in section 5. The vector index cannot answer these questions, because it does not store attempts, error classes, costs or leases.

**What the ledger costs.** The ledger is not free. It adds a row per text chunk per model version, stores the model output a second time, creates vacuum work during the run and needs a retention rule. Speed was not the problem: on six million rows it handled 25,000 to 42,000 rows a second, far more than any provider rate limit lets you call. The real cost is for the database it shares. A transactional workload running next to it dropped from 392 to 76 updates a second when 128 workers were claiming rows.

{{< accordion "The ledger benchmark in detail: six million rows, 8 to 128 claimers, fillfactor" >}}

We built a ledger of six million rows (two thirds done, each with a 256-dimension vector) next to a small transactional load, on one of the test machines with nothing else running: 16 vCPUs and a network volume provisioned at 6,000 IOPS.

| | 8 workers | 32 workers | 128 workers |
|---|---|---|---|
| Claim, store and mark 100 rows, median (two runs) | 21 ms | 118 ms | 259 ms |
| Same, p99 | 233 to 245 ms | 203 to 209 ms | 716 to 761 ms |
| Rows per second | 24,700 | 27,600 to 27,800 | 41,400 to 42,000 |
| Updates that were HOT | 0% | 0% | 5% |
| At fillfactor 75: median, p99, rows per second | 20 ms, 295 ms, 21,800 | 106 ms, 207 ms, 29,700 | 481 ms, 813 ms, 27,400 |
| Transactional load next to it (asks 500 a second, got 392 alone) | 356 | 134 | 76 |

The table took 6.2 GB, 5.2 of it heap. The progress query scanned it in one second and the resume query in a second and a half, and the two runs landed within 2 percent of each other on throughput. Even on this disk the ledger moved 25,000 to 42,000 rows a second, far beyond what any provider budget lets you call. The benchmark only moves rows between states: its store step writes no vector, and its mark puts the row back to pending so the claimers never run out.

The cost to plan for is what the ledger does to its neighbours. The transactional load could not get its 500 updates a second out of this volume even alone, and with 128 claimers beside it that dropped to 76. We did not separate disk from CPU there, so take it as the thing to measure on a shared database, not as a number. The second cost is churn: 90 seconds of claiming left about 8 million dead tuples and autovacuum finished no pass. The claim only writes the lease, which no index covers, so it can be a HOT update (no new index entries) if its page has room; the store and the mark change the state, which the partial index reads, so they never are. With full pages almost no update was HOT. At fillfactor 75 every claim was, a third of all updates and the most this design allows, which left 40 percent fewer dead tuples for a heap half as large again. It bought no throughput on this machine and did nothing for the transactional load.

On the laptop, with a fast local disk, the same benchmark ran up to four times faster (55,000 to 102,000 rows a second), the transactional load got its 500 a second alone and with 8 claimers, 410 with 32 and 250 with 128, and the progress query took twice as long after the churn at full pages and no longer at fillfactor 75. Both sets of output are in the repository. Give the table a fillfactor of 70 to 80 and its own autovacuum settings (a low scale factor), vacuum between stages, and partition by run so a finished run is dropped instead of deleted.

{{< /accordion >}}

### Decision 3: paid once

Store the model output under the ledger key before anything else uses it. Write to the sink as an upsert on an id that is always the same for the same document. Hash the document when the unit runs, not when it was put on the queue. Do not rely on idempotency keys at the provider: on 9 November 2026 we found none documented for OpenAI's embeddings or chat completions endpoints.

{{< accordion "Details: vector store upserts and idempotency keys" >}}

Read and hash the document when the unit runs, not when it was enqueued, so an edit after enqueue is never embedded stale. Write the model output under the ledger key before anything uses it. Write the sink as an upsert on a deterministic id. Every mainstream vector store can do that: Milvus only with auto id off, and Weaviate with a UUID derived from your document and chunk id (UUIDv5), never from the content, which would create a new object on every edit. Side effects outside the index, a CRM field or a notification, take the same three tests.

Provider-side idempotency keys depend on the provider and on the exact endpoint, so check the reference page of the endpoint you call. On 9 November 2026 we found none documented for OpenAI's embeddings or chat completions endpoints; the `X-Client-Request-Id` header there is for looking a request up with support, not for deduplication. Where a key exists, treat it as protection for a retry seconds later, never for a resume hours later.

{{< /accordion >}}

### Decision 4: one rate budget across all workers

The provider's limits on requests and tokens per minute decide how fast the run goes. Adding workers beyond that limit only makes the run fail faster. The budget has to hold across workers that come and go. There are three common ways to do that: a token bucket row in Postgres, an atomic script in Redis, or a single dispatcher that releases work at the allowed rate. A retry goes back through the budget instead of sleeping inside the worker. Give the backfill its own share of the account's limit, so live traffic keeps room. We did not test these designs under load.

### Decision 5: for work that can wait, submit, park, collect

Provider batch endpoints cost half and take up to a day ([OpenAI](https://developers.openai.com/api/docs/guides/batch), [Anthropic](https://platform.claude.com/docs/en/build-with-claude/batch-processing)), so a crash also costs half as much to replay. Before you submit, write a row with your own correlation id. Apply the results per item, because a batch that succeeds can still contain failed items.

{{< accordion "Orphaned batches, collection and the per-batch limits" >}}

Provider batch endpoints cost half and take up to a day ([OpenAI](https://developers.openai.com/api/docs/guides/batch), [Anthropic](https://platform.claude.com/docs/en/build-with-claude/batch-processing)), which also halves what a crash replays. Write an intent row with your own correlation id before you submit, and look for an orphaned batch with that id before submitting again (OpenAI batches take metadata for this; elsewhere match on creation time and request count). Store the provider's batch id on the intent, make collection its own retryable unit, and apply results per item, because a batch that succeeds can hold failed items. An expired or cancelled batch resubmits only the rows that are not done. Mind the per-batch limits: 50,000 requests and 200 MB at OpenAI, 100,000 requests or 256 MB at Anthropic, and at OpenAI 50,000 embedding inputs per batch, so six million documents is at least 120 batches.

{{< /accordion >}}

### Decision 6: identity and cutover

Provider, model, dimensions and prompt version are part of the key, because vectors from two models cannot be compared. If two models have the same dimensions, a run that resumes under the other model fills the index with results that look plausible and are wrong, without any error. Three rules prevent this: pin dated model names, compare the model in every response with the key, and build the new index beside the one being served so the switch is a single step.

{{< accordion "How a model changes under you, canary texts and cutover" >}}

Provider, model, dimensions and prompt version are in the key, because vectors from two models are not comparable. Where the dimensions differ, the database refuses the write. Where they match, a run that resumes under another model fills the index with plausible, wrong results and no error: after a configuration change, an Azure OpenAI deployment set to upgrade its model version, a failover to a provider with the same dimensions (`text-embedding-ada-002` and `text-embedding-3-small` both return 1,536), or `text-embedding-3-large` with `dimensions=1536` to fit the existing column. Pin dated model names and compare the model in every response with the model in the key. Where the response cannot tell you (OpenAI's embedding models have no dated names, so the `model` field cannot show a change behind the name), embed a few fixed canary texts at the start and every few thousand documents and compare them with their stored vectors: the same model lands above 0.99 cosine similarity, another model far below. Build beside what is being served and switch in one step: an [alias](https://www.elastic.co/docs/manage-data/data-store/aliases) in Elasticsearch and OpenSearch, a view over versioned tables in pgvector.

{{< /accordion >}}

Write two more definitions in the decision record before the run starts. "Done" is a cutover threshold, with every failure listed by reason. "Stuck" means that no row of a stage changed state for N minutes or that spend is above plan, and it comes with a hard budget stop that ends the run between calls. The checklist in section 6 covers both.

## 4. Where to run it: four shapes

| Shape | Gives | You still build | Watch for |
|---|---|---|---|
| **Queue with workers** (RabbitMQ, SQS) | Delivery, fan-out, any language | The ledger, the progress view, the rate budget, retry with delay | A poison message that loops forever, acknowledgement timeouts |
| **Kafka** | A log with offsets per partition | The ledger, per-message retry, the progress view | A failing message stalls its partition |
| **Job library on your database** (JobRunr, db-scheduler, Oban, River, Hangfire) | Retries, state per job, a progress view, no new infrastructure | The ledger | Load on your database, and what is replayed after a hard kill |
| **Workflow engine** (Temporal) | Workflows as code, an answer per activity in the history | The ledger still, and activities that heartbeat | A cluster to run, history and payload limits |

{{< accordion "The four shapes in full: limits, version notes and Spring Batch" >}}

| Shape | Gives | You build | You run and pay for | Breaks |
|---|---|---|---|---|
| **Queue with workers** (RabbitMQ, SQS) | Delivery, fan-out, any language | The ledger, the progress view, the rate budget, retry with delay | The broker you operate | `consumer_timeout` takes a delivery away from a worker still working on it after 30 minutes. Use [quorum queues](https://www.rabbitmq.com/docs/quorum-queues): their delivery limit, 20 by default since 4.0, drops or dead-letters a message that keeps failing. Since 4.3 a `basic.nack` with requeue no longer counts towards that limit, and neither does a consumer timeout (a `basic.reject` and a lost connection do: [the table](https://www.rabbitmq.com/docs/quorum-queues#when-is-delivery-count-incremented)). So a worker that nacks on every error loops a poison message forever, and so does a unit that always outruns the timeout. Spring AMQP's listener containers roll a failed message back with `basic.nack` and requeue it by default (we checked spring-rabbit 3.2.5). On SQS, the 12-hour visibility cap |
| **Kafka** | A log: the consumer commits offsets per partition | The ledger, per-message retry, the progress view | The cluster | A consumer that does not poll within `max.poll.interval.ms` loses its partitions. A message that keeps failing stalls its partition, because the offset cannot move past it. Share groups in Kafka 4.x add per-record acknowledgement and a delivery count |
| **A job library on your application database** (JobRunr, db-scheduler; outside Java Oban, River, Solid Queue, Hangfire) | Retries, state per job, a progress view, no new infrastructure | The ledger | Load on your database | The job store is as available as your database. JobRunr after a hard kill: open source repeats the steps finished since its last save, Pro only the step in flight |
| **A workflow engine** (Temporal) | Workflows as code with replay, timers, an answer per activity in the history | The ledger still, and activities that heartbeat | A cluster (frontend, history, matching and worker services plus a persistence store, and someone on call for it) or the hosted service | One workflow's history is [limited](https://docs.temporal.io/workflow-execution/limits) to 51,200 events or 50 MB, and 2,000 pending activities or child workflows, so a large fan-out is child workflows in batches with Continue-As-New. A payload is limited to 2 MB, and 100 vectors at 1,536 dimensions in one activity result reach or exceed it in the default JSON encoding: store a reference |

Spring Batch, which a Spring shop will ask about, restarts a chunk-oriented step from its last committed chunk through its job repository. That is the ledger idea at chunk granularity for one job instance, and it leaves the answer per provider call, the model check and the rate budget to you. After a hard kill nothing notices the dead execution: it stays STARTED in the job repository and a restart is refused until someone marks it failed, so in our detection table it would read "never, by itself".

{{< /accordion >}}

## 5. What we measured: the kill test

**What it proves and what it does not.** The test compares how designs recover from a crash. It does not measure capacity. Every implementation ran on one machine together with its broker, its databases and a fake provider, with the rate limit set high on purpose.

**The setup in one paragraph.** One pipeline embeds 10,000 support tickets and then classifies and summarises each one. We built it on RabbitMQ with Go workers, on Temporal, on JobRunr open source and on JobRunr Pro, each without and with the ledger of decision 2, and each with two worker processes. A test script kills worker A without warning at a chosen step of claim, call, store, sink and mark, and restarts it two seconds later. It does that three times per run. A local fake provider keeps an invoice, so we can count every call we paid for twice. We did 251 runs on three AWS machines and none failed.

```mermaid
flowchart LR
    H[Harness] -->|kill -9 at a chosen gap,<br/>restart after 2 s| WA[Worker A<br/>16 units at a time]
    T[RabbitMQ, Temporal<br/>or JobRunr] --> WA
    T --> WB[Worker B<br/>16 units at a time]
    WA --> FP[Fake provider<br/>keeps an invoice]
    WB --> FP
    WA --> PG[(Postgres:<br/>ledger and pgvector)]
    WB --> PG
    FP --> INV[Paid twice?<br/>counted per call]
    H -.->|reads| INV
```

{{< accordion "The test setup in detail: machines, versions, the fake provider, each implementation, how a kill works" >}}

**Environment.** Three AWS c8g.4xlarge instances (Graviton4, 16 vCPUs, 32 GB, Amazon Linux 2023, a gp3 volume at 6,000 IOPS), one per stack, so no run shared a machine with another: RabbitMQ on the first, JobRunr open source on the second, Temporal and after it JobRunr Pro on the third. Workers, broker, databases and the fake provider ran on the same machine, so there is no network between them. PostgreSQL 17.11 with pgvector, RabbitMQ 4.4.0 on a single node with quorum queues, Temporal server 1.29.7 with Java SDK 1.30.1 on its own Postgres, JobRunr 9.0.3 open source and Pro, Corretto JDK 25.0.5, Go 1.27.3. The exact configuration of every implementation is in the repository. Before that we ran the whole matrix three times on an Apple M4 Pro laptop. Those results are in `results/`, the AWS ones in `results-aws/`, and the numbers below are the AWS ones. The two agree on every finding, and we say so where a number moved.

**The pipeline.** 10,000 synthetic support tickets of 250 to 650 words, in chunks of 100. Per chunk: one embeddings request for the 100 documents (256 dimensions), an upsert into pgvector, then per document one generation request that returns a classification and a summary, and an upsert of those. Two worker processes, 16 units at a time each, for every implementation.

**The provider** is a local fake that keeps an invoice. Embeddings: lognormal latency with a 200 ms median; generation: 120 ms median. It completes and bills a request even when the client has gone away, which is the assumption the floor in finding 3 rests on. It does not model idempotency keys, batch endpoints, partial responses, streaming or network partitions. Dollars use list prices checked on 9 November 2026: OpenAI `text-embedding-3-small` at $0.02 per million tokens, Anthropic Claude Haiku 5.5 at $0.10 per million input and $0.50 per million output tokens for prompts up to 100,000 tokens, a tenth of Haiku 4.5's price per token ([pricing](https://platform.claude.com/docs/en/about-claude/pricing)). One clean run of 10,000 documents costs $0.95 at those prices. A larger model multiplies every dollar figure; the counts stay the same.

**The lineup.** Each tool runs twice, without the ledger and with it.

- **RabbitMQ + Go**: one message per chunk on a quorum queue at its defaults (with a dead-letter queue so drops can be counted), prefetch 16, acknowledge after the chunk, `nack` with requeue on any error and no delay. The provider calls go through Go's default HTTP transport, which keeps two idle connections per host, so most calls opened a new connection (cheap on localhost).
- **Temporal**: a child workflow per chunk and a separate activity for each provider call and each sink write, 202 per chunk, so a completed call's answer is in the history (the embed activity returns its 100 vectors, small at 256 dimensions). Start-to-close 2 minutes, heartbeat timeout 20 s, default retry policy.
- **JobRunr**: one job per chunk, every provider call a `runStepOnce` step (durable jobs). The embedding step writes the vectors itself and returns nothing large. Library defaults: 15 s poll interval, 10 retries. Open source and Pro, identical code.
- **With the ledger**, the tool only runs the unit, and the unit calls the same ledger code, in Go for the RabbitMQ workers and in Java for the other three, with the same SQL. On Temporal that is one activity per provider call that also does its own store, sink and mark, 101 per chunk, which is why its clean run took 49 seconds against 75 without the ledger.

**A kill.** `CRASH_AT=enrich:<gap>` arms a crash point in worker A, and the first time A reaches it the process calls `os.Exit(137)` or `Runtime.halt(137)`: no deferred code, no shutdown hooks, the kernel closes the sockets. That is `kill -9` at a known place. A restarts two seconds later, like a pod. Three kills per run, each 12 seconds after worker A started or restarted, so about 15 seconds apart, at each of the four gaps of the write-order table, for all eight combinations, and a separate set of runs at `embed:after_call`. Each combination ran three times, the freeze, alias and poison tests twice. Tables show the median. That is 251 runs, and none failed or had to be repeated.

One property of the setup matters for the size of the numbers: a restarted worker starts its 16 chunks together, and the kills came at a fixed interval, so they were in step with the work. Most chunks in flight were close to done when the worker died (on average 89 of 100 generations on RabbitMQ and 76 on JobRunr open source), which is near the worst case for a design that replays whole chunks; a kill at a random moment would replay about half as much. The same lockstep decides the JobRunr open source numbers below, because its saves run on the server's poll cycle, which starts with the server.

{{< /accordion >}}

### Paid twice, per kill

| | Generations | Embedding inputs | Dollars | Labels changed on replay | Extra index writes |
|---|---|---|---|---|---|
| RabbitMQ | **1,413 to 1,432** | **1,600** | **$0.136 to $0.138** | 66 to 70 | 3,000 |
| RabbitMQ + ledger | 14 to 16 | 0 | $0.0012 to $0.0014 | 1 to 2 | 0 |
| Temporal | 7 to 11 | 0 | $0.0006 to $0.0009 | 0 to 1 | 0 |
| Temporal + ledger | 14 to 15 | 0 | $0.0012 to $0.0013 | 0 to 1 | 0 |
| JobRunr open source | **1,212 to 1,230** | **1,600** | **$0.119 to $0.120** | 65 to 70 | 2,800 |
| JobRunr open source + ledger | 14 to 16 | 0 | $0.0012 to $0.0014 | 0 to 1 | 0 |
| JobRunr Pro | 14 to 16 | 0 | $0.0012 to $0.0014 | 0 to 1 | 0 |
| JobRunr Pro + ledger | 14 to 16 | 0 | $0.0012 to $0.0013 | 0 to 1 | 0 |
| RabbitMQ, one message per provider call (control) | 14 to 16 | 0 | $0.0012 to $0.0014 | 1 | 0 |
| JobRunr open source, one job per provider call (control) | 14 to 16 | 0 | $0.0012 to $0.0014 | 1 | 0 |

Each range covers the four points in the write order where we killed the worker. Each value is the median of three runs with three kills each. Every run finished with every document embedded and enriched, under every design, so at-least-once held everywhere. The differences were in what it cost and which answer was served.

1. **Without a ledger, a kill replays everything the tool had not yet recorded.** RabbitMQ acknowledges a chunk only when the whole chunk is done, so a kill replays 16 chunks from their first call. Temporal and JobRunr Pro record every call as it finishes. JobRunr open source saves its step records once per poll interval, so in this test it behaved like the queue.
2. **The size of the unit decides most of the bill.** With one message or one job per provider call, RabbitMQ and JobRunr open source paid again for only 14 to 16 generations per kill, without any ledger.
3. **No design gets below that floor.** Those 14 to 16 calls were running on the worker when it died. The provider finished and billed them, and the answers were lost with the process. The floor is the number of calls running at the same time, multiplied by the cost of one call.
4. **Where the tool already recorded each call, the ledger did not lower the bill.** That is the part of our position that did not hold. What the ledger still adds is the model check, failures recorded with their reason, the progress query and the cost per row.

{{< accordion "The four findings in detail" >}}

Each range runs over the four gaps of the write order; each value in it is the median of three runs of three kills each. The three runs never differed by more than 4 percent on the two chunk designs without a ledger, and by at most two generations per kill on the others, except Temporal without the ledger, which ranged from 7 to 13. The extra index writes column counts the kills before the sink; a kill after the sink added one or two more on every design.

**Finding 1: without a ledger, the unit of replay is whatever the tool records.** RabbitMQ records progress in the acknowledgement, after the whole chunk, so a kill replays the 16 chunks the worker held from their first call. Temporal records each activity's result in the workflow history, and JobRunr Pro writes each `runStepOnce` marker the moment the step finishes, so both replayed only the calls in flight. JobRunr open source saves the markers on the poll interval; the [durable executions guide]({{< ref "guides/advanced/durable-executions.md" >}}) warns that a hard crash can re-run the step that had just finished, and in our pipeline it was every step since the last save. Our restarted workers were killed 12 seconds into a 15-second save cycle, before the first save, so open source behaved like the queue; at a 5-second poll the kill landed shortly after a save and re-billed 67 generations (90 on the laptop). Neither is the number to plan with. A kill at a random moment replays what each job in flight did since the last save, which by our arithmetic (not a measurement) is about 600 generations per kill at 15 seconds and 300 at 5 in this pipeline. If you run JobRunr open source, make a job one provider request (decision 1, measured in finding 2), or add the ledger.

**Finding 2: the size of the unit decides most of the bill.** The two control runs make the unit one provider call: the chunk message or job embeds and writes its 100 vectors, then hands out one message or one job per document. RabbitMQ without a ledger then paid again for 14 to 16 generations per kill, the same as with the ledger. JobRunr open source did the same at every gap, because its save on the poll interval no longer matters when a job holds one call. Their clean runs took 45 and 47 seconds instead of 56 and 55. With the ledger, all four implementations also landed on 14 to 16 generations per kill, no embeddings and about one changed label. On the bill, decision 1 alone did what we expected the ledger to do.

**Finding 3: no design removes the floor.** The 14 to 16 calls per kill are the ones in flight on the dead worker's other threads when it died. The provider finished them and billed them, and their answers died with the process. Where in the write order the kill landed moved the count by one or two calls (a kill right after the call adds the call it interrupted); what was in flight decided the rest. Temporal without the ledger came in lower than with it (7 to 11) because its generation and write activities share the 16 activity slots, so fewer generations were in flight at any moment. The floor is concurrency times the cost of one call. Keep calls small, and if your provider offers an idempotency key on the endpoint you use, this is the gap it covers. Whether a real provider bills a request whose client has gone away depends on the provider and on streaming; we have not measured it.

**Finding 4: where the ledger did not matter, and where it did.** On Temporal, on JobRunr Pro and on both controls with one unit per call, the tool's own record of each call gave the same bill as the ledger. That is the part of our position that did not hold: on the bill, the unit of record decides, and the ledger is one way to get a small one. What the ledger added there is everything that is not about the bill: a place for the model check, failures recorded by reason, the progress query, the cost per row. The next three tests are about that.

{{< /accordion >}}

{{< accordion "Kills in the embedding stage instead of the enrichment stage" >}}

We also killed the embedding stage, right after the embeddings call returned, twice for every combination. The chunk designs replayed as before: per kill RabbitMQ paid again for 1,600 embedding inputs and about 1,360 generations, JobRunr open source for 1,600 and about 1,310. Everything else paid again for the one to three embedding requests in flight (150 to 250 inputs) plus 12 to 14 generations. Temporal had no kill in those runs: its parent workflow starts all 100 chunk workflows at once, so every embedding was done before the first kill was due. So we added a kill half a second into the run, when all 16 of worker A's units were inside an embeddings request on Temporal and on JobRunr (the Go workers start faster and were already past that point). Each of them paid for 1,600 embedding inputs again, with or without the ledger. That is the same floor, concurrency times the cost of one call, and it grows with the inputs per request. At these prices it is one and a half cents.

{{< /accordion >}}

### Detection and the time it cost

| | Work picked up by a live worker, median [range] | Interrupted document resumed | Run with 3 kills vs clean run |
|---|---|---|---|
| RabbitMQ | 2.3 s [1.1 to 2.3] | 11.8 s | 75 s vs 56 s |
| RabbitMQ + ledger | 13.1 s | 13.1 s | 75 s vs 57 s |
| Temporal | 20.9 s | 20.9 s | 77 s vs 75 s |
| Temporal + ledger | 20.8 s | 20.8 s | 72 s vs 49 s |
| JobRunr open source | 79.5 s | 88.6 s | 137 s vs 55 s |
| JobRunr open source + ledger | 79.5 s | 79.5 s | 127 s vs 57 s |
| JobRunr Pro | 79.7 s [76.6 to 80.7] | 79.7 s | 128 s vs 58 s |
| JobRunr Pro + ledger | 76.7 s [64.5 to 79.7] | 76.7 s | 116 to 127 s vs 58 s |
| RabbitMQ, one message per provider call | under 0.1 s | under 0.1 s | 51 s vs 45 s |
| JobRunr open source, one job per provider call | 79.5 s | 79.5 s | 123 s vs 47 s |
| JobRunr open source, 5 s poll | 30 s | 30 s | 78 s (no clean run at 5 s) |
| JobRunr Pro, 5 s poll | 28 to 30 s | 28 to 30 s | 76 to 78 s (no clean run at 5 s) |

The values are medians over 36 kills each (9 for the 5-second rows). RabbitMQ knew about a death at once. The 2.3 seconds is the wait for a free prefetch slot on the surviving worker, so the prefetch setting is part of your recovery time. RabbitMQ takes 75 seconds with and without the ledger: the same time, for a hundred times less on the invoice. A smaller unit did not make JobRunr notice sooner, because the poll interval decides that.

{{< accordion "How to read this table, and a confession about our first ledger" >}}

Medians over 36 kills each (9 for the 5-second rows). "Handed to a live worker" is how long a unit the dead worker held waited until another process started on it. Without a ledger on RabbitMQ and JobRunr that unit is a chunk, and the number is the median chunk of the 16. "In-flight document resumed" is the moment the exact document that was in flight started again, which for a chunk replayed from its first document includes the replay of everything before it: on RabbitMQ the worker spent ten seconds re-embedding and regenerating what it had already paid for. The broker knew of the death at once, because the socket closed, and worker B started on the first requeued chunk within a second. The 2.3 seconds is the median chunk, which waited for a prefetch slot: B's 16 were full of its own chunks, and worker A was back two seconds after the kill. With one message per call, slots free up every few hundred milliseconds. Prefetch is part of your recovery time. RabbitMQ lands on 75 seconds with and without the ledger: without it the time went into replaying chunks, with it into the 13-second liveness window. Same time, a hundred times less on the invoice. A smaller unit did not make JobRunr notice sooner, because that is the poll interval; section 2 says when that matters. The laptop gave the same picture, with 1.6 seconds for RabbitMQ.

**A confession.** Our first ledger recovered slower than the tool it ran on. The lease was a plain 60-second expiry on the row, so after a kill the next worker found every row leased by a dead process and waited a full minute, whatever the tool's own setting. We saw it in an early run on Temporal; on RabbitMQ the broker would have requeued the chunk within seconds, to a worker that could not touch its rows. The lease is a failure detector whether you design it as one or not. We moved liveness to a `workers` table: a heartbeat every 5 seconds, a row held by a worker silent for 15 seconds can be claimed, and the 120-second row lease stays as the backstop for a thread that hangs inside a live process. That brought the ledger to 13 seconds on RabbitMQ and let the tool's own detection decide on the others. A restarted pod could also release its previous incarnation's rows on boot, down to the restart time; we did not build that.

{{< /accordion >}}

### A worker frozen for 90 seconds

We froze worker A with `SIGSTOP` 12 seconds into the run and woke it with `SIGCONT` 90 seconds later. A frozen process keeps its connections open and sends no heartbeats. When it wakes up, it still believes it owns its work.

On RabbitMQ without the ledger, the woken worker and its replacement both did the work and we paid for both. On Temporal, on JobRunr and on every design with the ledger, the late writes of the woken worker were refused. Only the calls that were running at the moment of the freeze were paid twice.

{{< accordion "The freeze results per tool, and what each did when the worker woke up" >}}

| | Generations paid twice | Embedding inputs paid twice | Extra index writes | Work picked up by a live worker |
|---|---|---|---|---|
| RabbitMQ | 1,403 to 1,613 | 1,700 | 2,800 to 3,200 | 27 to 39 s |
| RabbitMQ + ledger | 20 to 27 | 100 to 200 | 0 | 27 s |
| Temporal | 21 to 30 | 0 | 0 to 3 | 21 s |
| Temporal + ledger | 32 | 0 | 0 | 21 s |
| JobRunr open source | 1,175 | 1,600 | 2,759 | 80 s |
| JobRunr open source + ledger | 15 to 16 | 0 | 0 | 80 s |
| JobRunr Pro | 15 to 16 | 0 | 0 to 1 | 80 s |
| JobRunr Pro + ledger | 15 to 16 | 0 | 0 to 1 | 67 to 80 s |
| RabbitMQ, one message per provider call | 19 to 24 | 0 | 16 | 27 s |
| JobRunr open source, one job per provider call | 15 to 16 | 0 | 0 | 80 s |

Two runs each; a single number means the two runs agreed to within a few units, a range shows both. The 100 to 200 embedding inputs on RabbitMQ with the ledger were one or two embedding requests in flight at the moment of the freeze, the same floor as the generations.

The freeze is the zombie case: the worker comes back, and what it does next depends on the tool. On RabbitMQ the broker closed the silent connection after 27 seconds (two to three of the 10-second heartbeat timeouts the Go client negotiates; 39 in one run) and requeued the 16 chunks, and worker B redid them from their first call. When A woke, our Go worker carried on with its own copies: its acknowledgements failed on the closed channel, but it had paid for every call and written every row a second time. JobRunr's woken server found itself declared dead, logged it, restarted and interrupted its jobs, and its late updates to them were refused because every job row carries a version. An interrupt only stops code that honours it; ours did. Temporal refuses a timed-out activity's completion, and the activity code itself runs on unless it heartbeats and notices. With the ledger, every write is conditional on holding the lease, so the woken worker found its rows owned by someone else and stopped; its event log has no new start after it woke. On RabbitMQ with the ledger that left 16 calls in flight on A and four to eleven more we have not traced.

90 seconds is only ten more than JobRunr needs to declare a server dead, and on the laptop that margin was not always enough. In the one laptop run of the open source control, A woke before the master had rescheduled its jobs, finished its calls, was told it had timed out, and picked the same 15 jobs up again a second later. That run billed 29 generations twice: the 15 jobs it ran again, and about 14 requests its HTTP client had timed out during the freeze and sent again on waking. JobRunr Pro's handover also took up to 96 seconds in the laptop freeze runs, which we have not explained. On AWS every JobRunr run handed over at 80 seconds or sooner.

{{< /accordion >}}

### The model alias repointed halfway

The run asks for the model `embed-latest`, which is an alias. Once 3,000 vectors are in the index, the provider points that alias at a different model with the same dimensions. Without a ledger every implementation finished without any error, and the index now mixed vectors from two models. On RabbitMQ and JobRunr 6,800 of the 10,000 vectors came from the new model. With the ledger every run stopped with `embed answered by text-embed-b-2026-06, ledger key says text-embed-a-2026-01` on the run row.

The tool made no difference here. What helped was comparing the model name in every response with the dated model the run expects, which is a few lines of code in any worker.

{{< accordion "Results per tool, and the caveat for OpenAI's embeddings endpoint" >}}

| | Vectors from the new model in the index | Vectors from the old model | What stopped it |
|---|---|---|---|
| RabbitMQ | 6,800 | 3,200 | Nothing. The run finished |
| Temporal | 900 to 4,200 | 5,800 to 9,100 | Nothing |
| JobRunr open source | 6,800 | 3,200 | Nothing |
| JobRunr Pro | 6,800 | 3,200 | Nothing |
| RabbitMQ, JobRunr open source, JobRunr Pro with the ledger | 0 | 3,200 | The run halted with `embed answered by text-embed-b-2026-06, ledger key says text-embed-a-2026-01` on the run row |
| Temporal with the ledger | 0 | 6,400 | The same halt |

The harness checks the count once a second. Temporal embeds every chunk before it enriches any (the same reason it has no embedding-stage kills), so on Temporal far more vectors were in before the check came round. Without a ledger, every implementation finished cleanly with an index that mixes two models, and no error anywhere. Search keeps returning results, and they are worse.

Here the tool made no difference. What did is comparing the model in every response with the dated model the run expects, a few lines in any worker. Our fake provider names the model that answered; against OpenAI's embeddings endpoint you need the canary texts of decision 6, which we did not test. The ledger holds the expected model per row and records the halt, so restarting becomes a deliberate decision about which model you want.

{{< /accordion >}}

### One percent poison documents

One document in a hundred gets a 400 error from the generation endpoint, which is not billed. Without the ledger the worker retries it like any other error. With the ledger a 400 is final: it is recorded on the row and the run continues. We stopped each run at 300 seconds, while a clean run takes about 55.

- **RabbitMQ, one message per chunk**: 1,152 of 9,900 documents enriched and **$7.62** paid twice, eight times the bill of a clean run.
- **Temporal and JobRunr**: nothing paid twice, but the run was stuck at 3,600 documents and kept retrying.
- **All four with the ledger**: finished in under a minute, with 100 rows marked `failed` and the reason on each.

Recording every call kept the bill flat. The run only finished when the 400 was treated as final.

{{< accordion "Poison results per tool, why each behaved this way, and the setting that fixes it" >}}

| | Ended | Documents enriched | Paid twice | Dead-lettered |
|---|---|---|---|---|
| RabbitMQ | Stopped at 300 s | 1,152 of 9,900 | 191,400 embedding inputs, 68,300 generations: **$7.62**, eight times the bill of a clean run | 0 |
| Temporal | Stopped at 300 s, retrying | 3,600 | 0 | |
| JobRunr open source | Stopped at 300 s, retrying | 3,600 | 0 | |
| JobRunr Pro | Stopped at 300 s, retrying | 3,600 | 0 | |
| All four with the ledger | Finished in 49 to 57 s | 9,900, and 100 rows `failed` with `poison_input` | 0 | 0 |
| RabbitMQ, one message per provider call (control) | Stopped at 300 s | 3,105 | 0, after 2.2 million refused requests | 0 |
| JobRunr open source, one job per provider call (control) | Stopped at 300 s, 100 jobs waiting on their back-off | 9,900 | 0, after 500 refused requests | |

Two runs each, which landed within half a percent of each other.

On RabbitMQ two documented behaviours of 4.4 met that plain worker. Since 4.3 a `basic.nack` with requeue no longer increments the delivery count ([quorum queues](https://www.rabbitmq.com/docs/quorum-queues), the table "When is delivery count incremented?"), so the delivery limit of 20 never fired and no poison chunk was dead-lettered. The returned chunks kept coming back to the same 32 slots, about 60 deliveries each, while 68 chunks were never delivered at all. The nack is not what made it expensive, though. With `basic.reject`, which we did not run, each of the 100 poison chunks would have been dead-lettered after about 20 deliveries, about 2,000 in all, so the bill would have been much the same, with 6,300 documents never enriched. What made it expensive is that every redelivery started its chunk again from the first call, with nothing in between. The fix on the queue: classify the error, park a terminal one with its reason, retry the rest with a delay through a dead-letter exchange and a TTL queue, and keep progress per document.

The controls with one unit per provider call show what the retry does on its own. Neither paid twice, because a refused request is free and every other call was already recorded. On RabbitMQ each poison message came straight back, and the 100 of them sent the provider about 7,300 refused requests per second for five minutes while the queue got through 3,105 documents (half that rate on the laptop). Against a real provider that ends in a rate limit or an abuse flag. JobRunr open source enriched every other document, and the 100 poison jobs had made five attempts each when the run was stopped, waiting on a back-off that would have taken about a day to run out. The difference is a delay between retries, which the queue fix above adds.

Temporal and JobRunr did not pay twice: the finished calls were recorded, and only the refused one was retried, which the provider does not bill. Neither run would have finished on its own, though. Temporal's default retry policy retries forever, and JobRunr's ten retries with its default back-off (3 to the power of the attempt, in seconds) take about a day to run out, while every chunk sat blocked at its 37th document with 63 behind it, because a chunk processes its documents in order. Both can be told: a non-retryable error type in Temporal's retry policy, and in JobRunr a `JobRunrException` thrown with `doNotRetry` set ([FAQ]({{< ref "documentation/faq.md" >}})), or a retry policy per exception in Pro. Neither does it by default.

A real provider adds a worse case we did not run: a refusal that comes back as a 200 (Anthropic's `stop_reason: "refusal"`, OpenAI's `refusal` field), which Anthropic [bills in some cases](https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback), for instance when it arrives mid-stream. Classifying the 400 does not catch it; checking the answer before storing it does.

{{< /accordion >}}

{{< accordion "What we did not run" >}}

A real provider, including whether it bills a request whose client has gone away. Vectors at 1,536 dimensions. SQS and Kafka. 100,000 documents and twenty interruptions in one run (the counts per kill do not depend on the size, the total does). A graceful deploy. The broker, the Temporal server, the job-store database or the sink down for twenty minutes. A rate-limited run and the designs of decision 4 under load. A billed refusal. An edit between enqueue and execution, a prompt change between kill and resume, a kill while a provider batch is parked. JobRunr Pro's batches and rate limiter. The harness is built so that you can add them.

{{< /accordion >}}

## 6. How to begin

If we were starting this backfill on Monday:

1. Make decisions 1 to 3 on the workers you already have: small units, the ledger, paid once. No new tool.
2. Run the kill script from the repository against your own pipeline, at the step that costs the most, and count what you paid for twice.
3. Then choose the shape:
   - **Already on RabbitMQ**: use one message per provider call, add the ledger, classify errors and retry with a delay.
   - **You need timers, long waits or orchestration across languages, and you have someone on call for a cluster**: Temporal, with the ledger on top.
   - **One JVM application next to a database you already run**: a job library with one job per provider call.

{{< accordion "The cautions that go with each choice" >}}

Then choose the shape. If you already run RabbitMQ and every unit fits well inside its acknowledgement timeout, send one message per provider call, add the ledger for progress and the model check, classify errors, retry with a delay, and stop there. Two cautions from the table in section 4: a unit that outruns the acknowledgement timeout loops forever on 4.3 and later, and the message that fans out the per-call messages needs its own deduplication (a kill between the last publish and its acknowledgement publishes them all again; we did not kill there). If the work needs timers, long waits or orchestration across services in several languages, and someone can be on call for a cluster, Temporal gives you that, with the ledger on top. If the pipeline lives in one JVM application next to a database you already run, a job library is the smallest step: one job per provider call, per-step records written at once as in JobRunr Pro, and the ledger for progress and the model check.

{{< /accordion >}}

### The checklist for the architecture decision record

1. What is one unit of execution, and what is the shortest timeout in its path?
2. Where is the row that says this document is done under this model?
3. What does a crash leave behind in each gap between claim, call, store, sink and mark, and which of those gaps are paid twice?
4. Does a replay regenerate an answer or read the stored one, and how do we ask again on purpose?
5. How long until a dead worker is noticed, which setting decides it, and what does a worker that wakes up after that do?
6. What holds the rate budget across all workers, and what share does live traffic keep?
7. Which errors are terminal, where are they recorded, and what stops a poison input from looping?
8. What happens when the model, the prompt, the chunker or the provider changes mid-run, and how would we know?
9. What is the cutover threshold, who signs off the failure list, and which alert fires when a stage stalls or overspends?
10. What does the run do when the broker, the database or the sink is away for twenty minutes?

## Appendix: JobRunr's guarantees

JobRunr runs a job at least once, notices a dead server after about 80 seconds at the defaults and skips finished steps on a retry. After a hard kill, the open source and Pro editions behave differently.

{{< accordion "JobRunr's guarantees, precisely" >}}

- **Delivery** is at-least-once. Every job is a row in your application database.
- **A dead server** is declared dead after four poll intervals without a heartbeat, and the master reschedules its jobs on its next check: about 80 seconds at the 15-second default, about 30 at 5 (measured in section 5).
- **Finished steps** recorded with `runStepOnce` ([durable jobs]({{< ref "guides/advanced/durable-executions.md" >}})) are skipped on a retry. After a thrown exception that holds in both editions. After a hard kill it depends on the edition: JobRunr Pro writes the record the moment a step finishes, while open source saves it on the poll interval, so the steps finished since the last save run again (measured in section 5).
- **The step in flight** runs again in both editions, so it has to pass the three tests, and it is best kept to one provider call.
- **A server that was declared dead and wakes up** (a long GC pause, a frozen VM) finds itself timed out, logs it, restarts and interrupts the jobs it held. Its late updates to those jobs are refused, because every job row carries a version. A step that does not honour the interrupt carries on, and calls already sent to the provider are paid for (seen in the freeze test).
- **A job that fails** is retried ten times with a back-off of 3 to the power of the attempt in seconds, about a day in all. Throw a `JobRunrException` with `doNotRetry` for an error that should not be retried.
- **On a deploy** the server stops taking work, waits `interrupt-jobs-await-duration-on-stop`, then interrupts, and unfinished jobs go to another server ([deployment]({{< ref "documentation/deployment.md" >}})). That grace period, and Kubernetes' `terminationGracePeriodSeconds`, has to cover your longest unit. We did not test a deploy.
- **Not offered**: exactly-once effects, a checkpoint inside a step, workers outside the JVM, and large payloads in step results (store a reference, not the vectors).

{{< /accordion >}}

---

The code, the fake provider, the harness and every raw result are in [the repository](https://github.com/iNicholasBE/embedding-kill-test). The JobRunr Pro build needs a trial licence, which you can [request here](/en/try-jobrunr-pro/); everything else runs without one. If you want a second pair of eyes on your own pipeline against this checklist, ask us for an [Architecture Review](/en/training/architecture-review/).
