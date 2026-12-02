---
title: "Moving Batch Off Control-M to Java: What You Keep, What You Lose, What You Move First"
description: "A practical guide for the architect who has to sign off the move from Control-M, Autosys or mainframe batch to Java: how to decide where the orchestration line goes, the five design decisions that save you an incident later, the bridge that keeps both sides honest, and how to begin."
keywords: ["control-m migration", "control-m alternative java", "replace control-m", "autosys migration", "legacy job scheduler replacement", "mainframe batch to java", "enterprise job scheduler", "workload automation java", "batch window", "nightly batch java"]
images:
  - /blog/control-m-to-java.webp
image: /blog/control-m-to-java.webp
date: 2026-11-10T10:00:00+01:00
author: "Nicholas D'hondt"
draft: true
tags:
  - blog
  - job scheduling
  - control-m
  - migration
---

If you are reading this, your batch runs on Control-M, Autosys or a mainframe scheduler, your applications are moving to Java, and someone has asked you what happens to the scheduler. It can be done. It is neither cheap nor quick, and the programmes that went well made a handful of decisions early that the others made late or never. This article is those decisions, in the order we would make them, with the things that went wrong for other people and how to avoid them.

A word on who is talking. We build JobRunr, a job scheduling library for Java, so we have a view. We have also sat in enough of these reviews to know that "we'll use a library" is not an answer the board accepts, and it should not be. So we rebuilt a real nightly close twice, once with our product and once with Spring Batch and Quartz, put both through the same crash tests, and published everything in [one repository](https://github.com/iNicholasBE/control-m-to-java). Where architects and operators who run these estates are quoted, their words are trimmed for length and nothing else.

> **If you only read this box.** Decide where the orchestration line goes before you touch a scheduler. Control-M keeps the cross-system and mainframe work, in-application scheduling takes over inside each Java domain, and the two meet through one bridge with a deduplicated handshake. That is where every estate we have seen or heard about ended up, usually by accident. Better to go there on purpose.
><br/>
><br/>
> Before the first line of code: export the estate, find the person who can explain each chain, check a replay baseline exists, and check the control framework allows the target. Then make five design decisions once, for every chain: business date as a parameter and triggers in UTC, idempotent steps with keys, a hidden-dependency review, a data-boundary check, and a connection budget for the job store.
><br/>
><br/>
> Run the first chain in shadow mode through a month-end, hand the review board the fourteen-question checklist at the end, and keep the old definitions until the new ones have earned their place.

## 1. Start by deciding where the line goes

The question is not "which scheduler replaces Control-M". Nothing replaces Control-M wholesale, and the programmes that tried are the ones with the war stories. The question is where the orchestration line sits: which chains stay on the enterprise scheduler, which move inside the Java applications, and how the two talk.

Three questions settle it for each chain. Does it cross a system boundary? Does it share a business calendar with other systems? And who answers the phone at 03:00 when it fails, and what do they look at? For most estates that puts the line at the domain boundary. Control-M keeps every chain that touches the mainframe, SAP, managed file transfer or another system's conditions. Inside a Java domain, the application schedules its own work.

One thing to watch: two hybrids look alike and are not. In one, Control-M keeps the cross-system edges and each domain owns its chains. In the other, Control-M keeps everything and merely calls your Java. The second is the vendor's preferred outcome and perfectly fine, as long as the change queue is not the thing you are trying to fix. For most teams it is:

> "We in the DEV environment have to wait 3 hours for a support desk ticket in order to run a 4 minute stored proc. Our offshore team frequently has to wait a full 24hrs for turnaround on their tests."

> "The job creation is manual and handled by a different team. We aren't allowed to use the Control-M APIs to create and maintain the jobs."

And the mirror image, from a sysadmin whose risk team had decided that everything, including log rotation, must run under Autosys:

> "What happens, I asked risk, if the Autosys agent goes down? 'Well', they said, 'we will need a Puppet job to check for that and if it does go down raise a ticket with you.'"

So establish three facts before the inventory. Does the control framework already mandate a central scheduler, or vendor-supported software, for everything? Will risk and audit read in-application scheduling as escaping change control? They will, unless the console and the checklist at the end give them the same controls. And who owns each side of each bridge, by name, so you do not rebuild the ticket queue you just left.

For the record, here is how the candidates compare when each gets the same three lines. Use it to defend the choice, not to make it.

| Candidate | Gives | Costs | Breaks |
|---|---|---|---|
| **Keep Control-M, have it call Java** | One console, calendars, SLA, the audit trail you have, jobs-as-code where your estate adopted the Automation API | The licence stays. Every Java job still needs a definition on the old side | Two places to look when it fails. The team that owns the scheduler still owns your change queue |
| **Swap the scheduler** (JAMS, Stonebranch, Redwood, HCL, ANOW) | Same operating model, definitions largely preserved, a price reset. The migration most practitioners made | A conversion project of its own. Execution-based licences on some targets | Nothing changes for the developers who wanted to own their jobs |
| **Spring Batch, scheduled by Quartz** | Chunked, restartable steps with their own metadata; a clustered trigger with calendars and misfire policies | No crash recovery, no join, no resource cap, no console: all yours to write (section 7) | Quartz misfires and row-lock contention under many nodes; metadata tables grow without a retention policy |
| **JobRunr** (ours) | Scheduling, chains and batches, retries, dashboard, step-once semantics, in your database | The job store is exactly as available as your application database. Chains, rate limiters, mutexes, business-day calendars and transactional enqueue are paid; SSO and roles are enterprise tier | No forecast, no predictive SLA, no cross-system conditions. A chain is only as idempotent as the steps you write |
| **Temporal** | Durable workflows as code with replay, timers, child workflows, its own UI | A separate control plane or the hosted service, a determinism-constrained programming model, a platform team | One workflow's history is capped at 51,200 events, so a 500-way fan-out is child workflows by design |

Airflow and Kestra are platforms a team runs for everyone, with definitions outside the Java codebase. Different problem, and worth a separate conversation if your data engineers are already there.

## 2. Before anyone writes code: the inventory

The single most useful week of the whole programme is the one where you export everything and read it. Three gates per chain, before any classification:

1. **Who can explain what this chain does?** A name, not a team. The most agreed-with thing we have heard on COBOL to Java migrations, by a wide margin:

   > "The main issue is not so much at dev side, but from business side. Those modules are so old that no one actually knows how and why they work. Business analysis is what is problematic."

   A mainframe architect said the same thing with fewer words: "Most of these projects fail because nobody can explain what the batch job actually does. Lead with that."

2. **Does a replay baseline exist?** Some shops keep inputs and outputs as GDG generations or checkpoints. Others clobber the output every night. If yours clobbers, creating the baseline is the first job of the migration, because without it you cannot prove the Java version produces the same answer.

3. **Does the control framework allow the target at all?** Ask before you build, not after.

Then classify every definition into four buckets: single jobs with no conditions, chains inside one domain, chains across systems, and mainframe-only. The first bucket is bulk work. A script can emit a Java recurring-job skeleton per definition, and the ones that only call a mainframe utility stay where they are. The second bucket is your waves. The third is bridges. The fourth stays. On our synthetic 9,000-definition estate the classifier returns 22, 55, 12 and 11 percent; those are the shape we gave the generator, not evidence about yours.

Two things hide in the run history that the definitions will not tell you, and this is the moment to look. The first is the chain's real duration and its slack to 06:00 at the 95th percentile, which decides wave order whatever the bucket says. The second is the dependency nobody wrote down: "B starts at 02:30 because A always finishes by 02:00." A COBOL developer, from the other side of the same gap:

> "Integrations I have worked on running cron jobs in a mainframe setting have needed an extra JCL step of up to 30 minutes to make sure the Java process completes before the next COBOL step runs, since the COBOL step consumes that data."

Both queries ship with the `ctminv` tool in the repository, which also exports the definitions and the run history from Control-M and Autosys. The hidden-dependency one comes with a warning we earned: on its own, "B starts within 15 minutes of A's end on 90 percent of nights" returned 167,000 pairs on the synthetic estate, a precision of 0.1 percent, because jobs on fixed start times sit minutes apart by coincidence. Keep only pairs where B's start time moves with A's end time, group by flow, and the same estate comes back as 211 groups, three in four real. A quarter of the planted dependencies held on fewer than 90 percent of nights, and no timing rule finds those. People do, which is why gate one comes first.

One more kind of dependency no query finds: logic in JCL utility steps, REXX and CICS screens is part of the chain, not plumbing. One migration declared a 65-step job unmigratable, and half the steps were sort, copy and catalog. Read them.

## 3. Five design decisions to make once, for every chain

These are the five places where migrations we know of went wrong, and in each case the fix is a design rule you adopt before wave 1, not a feature you buy. Settle them in the first month and every chain after that inherits them.

### Decision 1: the business date is a parameter, and triggers are in UTC

What goes wrong: a job scheduled between 02:00 and 03:00 on the DST changeover night runs twice, or not at all, or shifts by an hour, depending on the scheduler and the direction of the change. We ran the same trigger through three schedulers in section 7 and got three different answers. A DBA who had been bitten:

> "I've scheduled critical jobs to either run at 12:59am, to avoid the double run of a fall back when DST ends, or 3:01am, to avoid the spring forward and potential skipping of the job."

Then month-end falls on a Saturday and the Monday rerun must produce Friday's figures, and somewhere a step called `LocalDate.now()`.

The fix: trigger in UTC, which behaved identically in every scheduler we tested, and resolve the business date exactly once, in the trigger, so every step receives it:

```java
@Recurring(id = "nightly-close-trigger", cron = "0 0 1 * * MON-FRI", zoneId = "UTC")
public void trigger() {
    LocalDate businessDate = businessCalendar.previousBusinessDay(LocalDate.now(ZoneOffset.UTC));
    chains.start("nightly-close", businessDate, 1);      // the enqueue contract from section 4
}
```

No step reads the clock. If your estate is Control-M, the business date was always scheduler-owned, the order date, so this feels natural. If it is Autosys, you may find the calendar was never in the scheduler at all:

> "The Autosys part only has a scheduler. It runs a specific command on a given day at a given time. No checks for previous runs. Nothing. Each application has a simple text file that stores one date value for the last successful run. These shell scripts can reach 100 to 150+ lines of code."
>
> <cite>A data engineer on a hundred-application Autosys estate</cite>

If that is you, this decision is the first thing the migration gets right. Give the calendar an owner and a yearly extension step. One operator builds his calendars a year ahead by hand, with a December reminder, and that is fine as long as someone owns the reminder.

### Decision 2: every step is idempotent, and every external call carries a key

What goes wrong: a step commits its own database write, the JVM dies before the step is marked done, the chain resumes, and the step runs again. If that step charged a customer, you now have the incident every payment team has lived through once.

The rule: a completed step never reruns once its completion is written to the database. An interrupted one can, and so can a step whose completion was still waiting to be written when the process died. We measured exactly that in section 7, and the difference between open source and Pro there comes down to when the step marker is written. Either way, the design does not depend on it. Every step's side effect is idempotent by key, or its write and its marker commit in one transaction, and every call to an external system carries an idempotency key the receiver dedupes on. The version that needs nothing paid:

```java
ctx.runStepOnce("deliver", () -> {
    String key = "NIGHTLY-CLOSE-" + businessDate + "-" + runNumber;   // the regulator dedupes on this
    regulatorClient.deliver(key, report);
    deliveries.record(key, businessDate, runNumber);                   // UNIQUE on key: a second insert is rejected
});
```

If the JVM dies between the call and the record, the step reruns, the call carries the same key, and the receiver rejects it. We kill the process at exactly that point in section 7, on both implementations, and in every run the second delivery was rejected and the report was byte-identical.

Keep what batch teams already do well: partition the work and rerun only the failed slice, tag rows with a run number so a rerun deletes its own previous attempt, load to a temp table and swap at the end. And plan for duplicates at deploy time as well as at crash time. A rolling restart while a non-idempotent job fires is the same incident, and one Kubernetes team could only deploy when the job was not scheduled.

On the Control-M side, rerun scope is estate configuration (job, chain, rerun-and-continue), so check yours rather than assume one model. On z/OS, programs mostly carry their own restart logic, and that logic is what you port.

### Decision 3: hidden dependencies get a review, not a tool

Covered in section 2, and repeated here because it belongs in the design rules: the time-gap query finds candidates, the person named at gate one decides, and nobody buys tooling that claims to recover business dependencies from definitions. The mainframe community has seen every version of that pitch.

### Decision 4: the data boundary gets three checks

Short, because it is outside the scheduler and inside every chain. Copybook mapping (EBCDIC, COMP-3, REDEFINES) is where integrations break. A mainframe lead told a junior to spend two weeks on exactly that instead of on tools. Input validation the old side did silently is lost on the new side. One estate moved off the mainframe "just to corrupt their data because bad user input was no longer being detected". And a transfer step's return code means accepted, not done:

> "The NDM step only submitted a process. RC=00 just means NDM accepted the process. It is not telling you if it worked or not."

### Decision 5: the job store gets its own pool, and a budget

Control-M has its own repository and dispatches to agents. It never ran inside your application database. In-application scheduling does, and your DBA will ask about it in the first meeting, so have the answer ready. Give the job store its own schema and its own pool, separate from OLTP, and budget it:

```
connections per instance = workers + 2 (job polling and server heartbeat) [+ 1 if the dashboard runs in-process]
connections total        = instances × connections per instance
must stay under          = the DBA's grant for the job-store pool, with OLTP untouched
```

A fixed worker count is a guess. JobRunr 9 can lower the count itself when connection wait time rises and raise it when the database recovers. That policy and the pod autoscaler cannot both own the worker count. The policy does, and the autoscaler owns the instance count.

While you are with the DBA, settle the operating model too. Forty dashboards is not an operating model at 03:00, so run one dashboard instance per environment over every application's job store, SSO in front, owned by the NOC. And be clear with the review board that definitions become code owned by developers through pull requests: operations keeps control and loses authoring. People who have made that change do not describe it as easy, and they are glad they did:

> "Converting from an existing Control-M shop without jobs as code to using jobs as code is a battle. The people with the CTM knowledge don't have the devops knowledge."
>
> <cite>A Control-M admin who ran 3,500 jobs a night from source control at a bank</cite>

## 4. The bridge

Chains that span Control-M and Java need one contract, used everywhere, signed by the review board before wave 2. Here is the one we built and tested.

The mainframe step stays on Control-M. Its out-condition, an entry in the job's `eventsToAdd` block, releases a successor that hands the chain name and the business date to the Java side:

```json
"eventsToAdd": {
  "Type": "AddEvents",
  "Events": [{ "Event": "NIGHTLY-CLOSE-READY", "Date": "OrderDate" }]
}
```

Name events by a standard: `CHAIN-NAME-READY` and `CHAIN-NAME-DONE`, order date in the date field. Condition names are global per Control-M server, so the standard has to cover collisions too. A misnamed condition fires a job somewhere else.

Two transports, in the order estates can use them, because every sunset we know of ran on feeds and gateways rather than event buses: an MQ message keyed by chain name and business date, or a file drop with the key in the file name (`NIGHTLY-CLOSE-2026-10-27-READY`). REST over the REST job type is the same contract for estates that allow outbound HTTP from the scheduler host. Most banks we know do not, and that is fine.

The Java side enqueues under a deterministic id derived from chain name, business date and run number. Three rules:

1. Same id, same parameters: return the existing run. Never start a second one.
2. Same id, different parameters (a different input file): reject with the existing run and a reason. Never overwrite.
3. A true rerun for the same date is an explicit operator action with a new run number, so the id changes and the audit trail shows who and why.

```java
UUID id = UUID.nameUUIDFromBytes(("nightly-close|" + businessDate + "|" + runNumber).getBytes(UTF_8));

Optional<ChainRun> existing = chainRuns.find(id);
if (existing.isPresent()) {
    if (!inputHash.equals(existing.get().inputHash())) return conflict(existing.get());   // 409
    return ok(existing.get());                                                             // 200, attaches to the run
}
chainRuns.insert(new ChainRun(id, businessDate, runNumber, inputHash));                    // UNIQUE on id: racing callers cannot both pass
jobScheduler.create(aJob().withId(id).withJobLambda(() -> nightlyClose.run(businessDate, runNumber, JobContext.Null)));
```

Completion goes back as `CHAIN-NAME-DONE` the way the trigger came in, or through the Automation API's run service where allowed. Draw out the three failure cases before you build, because each one has bitten someone:

- **Java never acknowledges.** Control-M does not time out a waiting condition by itself. Most estates model the timeout as an SLA or time-limit job per chain. Check how yours does it.
- **The mainframe re-fires while Java runs.** Same id, so the second call attaches to the running chain.
- **The mainframe re-fires after Java completed.** Same id, so the call returns the completed run and nothing executes. One rule we only learned from the simulator: the Java side must re-emit DONE for that run, because the usual reason for a re-fire is that the first DONE was lost. Neither of our implementations did that until the simulator caught it.

What the contract does not cover: a resource pool or lock shared across the bridge. If a mainframe job waits on a resource a Java chain holds, or the reverse, that resource stays on Control-M and the Java side asks for it through the same handshake, never through a shared table. And two Java domains that today exchange Control-M conditions use the same contract over MQ or HTTP between themselves. A shared job store between domains is the tempting shortcut. It couples their releases and their database.

## 5. What you lose, and what you get back

Be honest with the board about this list, because operators will be. It is ordered by what people name when they describe life after the scheduler. The top rows came up in every conversation, the bottom rows once.

| What Control-M did | What replaces it |
|---|---|
| Alert on failure and on running too long | Metrics to your monitoring. Wire it once per environment |
| One place showing what failed where, across applications | One dashboard instance over many job stores (JobRunr; multi-cluster dashboard is enterprise tier). Temporal: its own UI. Quartz: nothing |
| Run and exclude calendars, first and last business day | Business-day cron (JobRunr, paid). Per-country holidays: your own versioned holiday file with one owner |
| Mark a step successful, cherry-pick, restart from the failed step | A completed step never reruns and an operator reruns one job in a chain (JobRunr). Restart from the failed step with checkpoints (Spring Batch) |
| Catch-up of runs missed while a host was down | One missed instance on restart (JobRunr). Misfire policy (Quartz, and it only catches up one night) |
| Audit trail: who reran what, when, with which parameters | Job history with every parameter, state change and attempt; the user needs SSO (enterprise tier). Nightly export to the log platform, purge gated on the export, account-level parameters masked |
| Separation of duties | Roles from OIDC claims (enterprise tier). Quartz: nothing |
| Conditions in and out, resource pools, locks | Chains and batches, rate limiters, mutexes (JobRunr, paid). Across systems: the bridge |
| Job revisioning | Code in a repository, reviewed in a pull request. Most scheduler estates had none, so this one is a gain |
| SLA with predictive "will miss 06:00". Forecast and what-if | Nothing. Alerts on lateness after the fact. Check whether yours was ever operated before counting it as a loss |
| Agents on z/OS, Windows, AS/400. Managed file transfer | Nothing. Keep both where they are |

A platform engineer running 20,000 Autosys jobs for financial reporting listed what his team would not give back, and it is a good list to build against:

> "Run and exclude calendars. When we were in cron we had to account for days it shouldn't run and then bake them into each and every script. Alerts based on how long a job has been running. Cherry pick job steps to run, or place particular steps in a state where the next step thinks it was successful. If a server went down when a job was supposed to run, it knows this and will run the missed jobs for you."

## 6. Running the migration

**Waves.** Wave 1 is chains with zero cross-system edges inside one Java domain, lowest transaction intensity first. The programmes that went badly moved the heaviest cores first. Wave 2 is chains with one edge, which becomes the bridge. Mainframe-only chains, MFT-heavy chains, and chains a regulator audits as one unit across systems stay for now, maybe forever. That is a result, not a failure.

**Change control.** During the parallel run the Control-M definition stays the source of truth and the Java definition is a candidate. File one change request per wave with the bucket list attached, not one per definition. The cutover change flips ownership for the wave and names the owner.

**The parallel run.** The Java side runs in shadow mode: it writes to a shadow schema and records external calls instead of making them, so only the old side has real side effects until cutover. Reconcile outputs file by file and explain every difference in writing, date-dependent drift included. Run through a month-end, and through the next year-end for any chain with annual processing. The advice we heard most often on bank migrations was "start before Q3, they love doing migration near end of year", and one financial system's Java reimplementation ran in shadow mode for a year before anyone trusted it. Budget for it: the old side stays alive and licensed for the whole run, and the database carries both, so size it with the DBA.

**Cutover.** Disable the old definitions, keep them a quarter, keep the rollback switch. Two rules we would not have written without hearing the stories. Strip near-realtime assumptions from a disabled job before it is ever re-enabled, or it processes its backlog with time-travel bugs. And never retire the platform a definition points at until the definition is gone: one team decommissioned the mainframe before Control-M was cleaned up, missed the schedule library, and could never remove the production jobs from the active jobs file again.

## 7. What we measured

We wanted to know whether the design rules above hold up when you actually kill the process, so we built the nightly close as Control-M defines it (file watcher, extract, risk scoring in 20 portfolio partitions, aggregate, regulatory report, deliver, with a business-day calendar, a pool of 20 database connections and an SLA of 06:00) and implemented it twice: with JobRunr, and with Spring Batch scheduled by Quartz, the stack most estates already own. Both halves are needed there: Spring Batch has no scheduler, it runs when something launches it, and in most estates that something is Control-M. Quartz has calendars and misfire handling but no step model and no restart.

A word on how the JobRunr side is shaped, because the first version we built was wrong in an instructive way. We had translated the Control-M flow literally: one JobRunr job per Control-M job, six of them chained, and a hand-written polling job to wait for the twenty partitions. It worked, and it was slow, because every hand-off between jobs waited for a poll and the join polled too. That is a Control-M shape, not a JobRunr shape. The JobRunr shape is one durable job per chain: the watcher is a recurring job that starts the chain through the enqueue contract, and the chain itself is a single job whose steps are `runStepOnce` calls, extract, score, aggregate, report, deliver, with the twenty partitions run in parallel inside the score step on a bounded executor (the bound is the Control-M resource pool) and each partition recording its own completion so a rerun skips the finished ones. No hand-offs, no join. On Pro the same chain becomes a batch: the parent job extracts under a mutex and fans out twenty child jobs that share a rate limiter, and a durable continuation runs aggregate, report and deliver once the children finish. Two hand-offs instead of six. Pro also writes each step's completion marker the moment the step finishes, which is the difference the kill tests are designed to show.

The conceptual spine (chains, deterministic ids, step-once) is ours, so the comparison favours it by construction. The Spring Batch build shows how far the incumbent stack gets with the same patterns and what it needs that we did not have to write: the join, the resource cap, the mutex, the markers, and crash recovery. No Control-M timing from us. We do not hold a licence and will not publish numbers for a product we cannot run. Your baseline is your own run history.

**Environment.** One laptop (Apple M4 Pro, 48 GB), JDK 25, PostgreSQL 16 in Docker, Spring Boot 4.0.9, Spring Batch 6.0.6, Quartz 2.5.2, JobRunr 9.0.2. Application and database on the same machine, JobRunr poll interval 5 s. These numbers compare designs, not capacity. Synthetic positions: 200,000 rows at 1x, 2,000,000 at 10x, 20 portfolios of uneven size.

### Window

| | Spring Batch + Quartz | JobRunr open source | JobRunr Pro |
|---|---|---|---|
| 1x, chain start to done | 2.7 to 3.9 s (3 runs) | 2.2 to 2.3 s (3 runs) | 17.4 to 19.0 s (2 runs) |
| 10x, chain start to done | 23.2 to 29.6 s (3 runs) | not yet run | not yet run |
| Where the time goes | Extract, one thread inserting 2M raw rows: 17 to 21 s at 10x. Scoring, 20 partitions in parallel: 5 to 6 s | Extract 1.0 s, scoring 1.0 s, the rest under a second. No hand-offs: the partitions run inside the step | Extract 1.0 s, the twenty child jobs start over about 4 s, plus two hand-offs of 6 to 8 s and 5.9 s: extract to the first child, and the last child to the finish job |

A confession first, because it is the most useful thing in this table. Our first open-source run came in at 4.8 to 7.0 seconds, and we nearly wrote that down as the cost of the scheduler. It was our extract: it handed each of the 200,000 lines to Postgres COPY in three separate writes. Buffering the lines into 256 KB chunks took the step from 3.6 seconds to 1.0 and the chain to 2.2. Measure your own steps before you blame the engine; the scheduler's own overhead between steps in the open-source chain is under a tenth of a second. The per-step work takes the same seconds everywhere. What differs is what happens between steps. Spring Batch and the open-source JobRunr chain run everything in one process, so there is nothing between steps. The Pro batch hands off twice, from the extract job to its twenty children and from the last child to the finish job, and in our setup each hand-off took 6 to 8 seconds. We tried the obvious suspects: the rate limiter off, the prefetch queue on, a 15 second poll interval instead of 5 (the hand-offs grew to 21 seconds), and a shorter one (5 seconds is the minimum the server accepts). Instant processing was active throughout, with a listener session on Postgres. [[CHECK WITH RONALD: is there a configuration that releases a batch's awaiting children and continuation on the event bus rather than on the periodic awaiting-jobs task? If so, re-measure and replace this paragraph; if not, state it as behaviour of 9.0.2.]] The rule we would give a team either way: keep a single-domain chain in one durable job, and use a batch when the fan-out has to spread across machines. All seven reports across the three implementations were byte-identical. The READY-file to DONE-file window adds the watcher's cadence on top (15 s on JobRunr here, 5 s on Spring Batch), which is a configuration choice, not a cost of the engine.

### Kill tests

`kill -9` at a marker, restart, wait for completion. Spring Batch: six kill points, three repeats (the report step is left out of the table, it behaved like aggregate). JobRunr open source and Pro: the five kill points that matter, two repeats each.

| Kill point | Spring Batch + Quartz | JobRunr open source | JobRunr Pro |
|---|---|---|---|
| extract | Resumed at the last committed chunk (90,000 to 95,000 rows in). Resume 1.3 to 1.4 s | Reran extract from its start. Resume 35 to 38 s | Reran extract from its start. Resume 48 to 53 s |
| scoring partition | All 20 partitions resumed at their own checkpoint, no committed chunk read twice | Reran the finished extract step, then scored again. Resume 35 to 38 s | Reran nothing that had finished; the partition jobs resumed. Resume 38 to 43 s |
| aggregate | Reran from the start of the step | Reran the finished extract, then aggregate. 37 s | Reran only aggregate. 28 s |
| deliver, before the regulator call | One delivery, zero duplicates | Reran the finished aggregate and report, then delivered once. 33 s | Reran only deliver. 28 s |
| deliver, after the call, before the receipt | The regulator was called again and rejected the second attempt on the idempotency key. One duplicate rejected per run | Same: one duplicate rejected per run, after rerunning extract, aggregate and report | Same: one duplicate rejected per run, nothing else reran |
| Every run | Completed, one accepted delivery, report byte-identical | Completed, one chain run, one accepted delivery, report byte-identical | Completed, one chain run, one accepted delivery, report byte-identical |

Three findings matter more than the table.

The one we built the test for: in ten Pro kills, no step that had finished ran again. In ten open-source kills, finished steps ran again in eight. The durable-execution guide says why, and the measurement agrees with it: open source saves step markers with the job on the poll interval, so a hard crash in the window since the last save reruns the step that had just completed, while Pro writes the marker the moment the step finishes. On both, the chain survived every kill with one delivery and an identical report, because every step was idempotent. That is decision 2 doing its job. If your steps are not idempotent, on open source the poll interval is the width of your incident, and on Pro the incident is the interrupted step itself.

Spring Batch's restart from the committed chunk is as good as it looks, and it is the thing Spring Batch does that the others do not. But after a `kill -9`, Spring Batch on its own leaves the execution marked running forever and refuses to restart it, because it records no owner and no heartbeat. The clean numbers exist because we wrote that recovery: an owner column, a heartbeat, a sweep that marks the stale execution failed and restarts it. Without it, an operator does that by hand at 03:00.

Resume times differ by an order of magnitude because JobRunr first has to notice the old server is dead (several poll intervals) and then applies its retry back-off. Both are tunable, and both go in the window calculation.

### Deploy during the chain

Spring Batch and Quartz, two nodes, 10x, a cron trigger due while both were up. Quartz fired once across the cluster. Stopping the node not running the chain had no effect. Stopping the owner during scoring: it stopped at the next chunk boundary within 0.8 s, the other node picked the execution up about a second later, all 20 partitions resumed at their checkpoints, one delivery, report identical. JobRunr: not yet run, and on the list.

### The contract and the bridge

Both implementations pass the same eighteen contract checks: 202 for a new run, 200 for the same run while running or done, 409 for a changed input file, a separate rerun for a new run number, one 202 and one 200 for two simultaneous POSTs, and READY in the inbox to DONE in the outbox in 3.9 s on Spring Batch. Against the simulated mainframe side, all three builds took a re-fire during the run, a re-fire after completion and a lost DONE file: one run per business date every time, one delivery, no step run twice, and after the lost DONE the re-sent trigger brought DONE back. Spring Batch over files and over REST, the JobRunr builds over files. The JobRunr build also refuses a Saturday business date with a 400 where the Spring Batch build accepted it, which is the kind of difference a parallel run exists to catch.

### DST

A 02:30 nightly trigger across 25 October 2026 and 28 March 2027, through each scheduler's own next-fire-time logic.

| Scheduler | 25 October, clocks go back | 28 March, clocks go forward |
|---|---|---|
| Naive wall-clock scheduler | Fires twice | Does not fire |
| Quartz cron in Europe/Brussels | Fires once, at 01:30 UTC, which is the second 02:30 on the wall clock (Brussels changes at 01:00 UTC that night) | Does not fire. No misfire recorded, the night is gone |
| JobRunr cron with zoneId Europe/Brussels | Fires once, then waits 25 h | Fires once at 03:30 local, then waits 23 h |
| Either cron in UTC | Every 24 h | Every 24 h |

The Quartz misfire tests added three things the Spring Batch module had to handle in its own code: a fire missed during an outage reports the recovery moment as its scheduled time, so the business date has to be mapped back. The catch-up fire ignores the business-day calendar. And neither policy catches up more than one missed night, where Control-M orders every missed day. We only found that by running it.

### Not run

JobRunr at 10x, the JobRunr rolling restart, the connection sampling and Pro with the self-learning worker policy. A real Control-M agent. Oracle, SQL Server and DB2 (the repository runs on them, we measured Postgres). A 30-night soak. A chain with a cross-platform hop in the critical path. A forty-step, 500-partition chain. The harness is built so that you, or we, can add them, and the results folder lists the exact commands.

## 8. What it costs, and what to put in the business case

Enterprise schedulers charge per job definition or per execution, with overage clauses and yearly uplifts, and no public price at estate scale. The licence changes on the way out are what nobody budgets for: an Automic customer started evaluating alternatives after Broadcom moved to execution-based pricing, "a manifold increase". We will not give you a Control-M number. Get three quotes and read the overage clause.

The comparison most estates never make, from someone who watched it happen:

> "After the first trivial applications were moved off the mainframe, they cost just as much on the new platform but you suddenly have to hire 20 more distributed platform engineers. So you end up with a couple of minor applications on distributed platforms and the rest stays on the mainframe and the circle starts again after some years."

So build the model with three columns and every input visible. For 9,000 definitions across 12 Java domains: the residual Control-M licence for the mainframe-only and cross-system buckets (your quote), plus one of JobRunr enterprise tier, one annual licence for unlimited production clusters at the [list price](/en/pricing/), Spring Batch and Quartz with the console, roles, audit export and crash recovery as build items at your rates, or Temporal's hosted service at its public price plus the platform team. Each plus database capacity from the connection formula and people from the bucket distribution.

Support at 05:50, when a chain is going to miss 06:00: the enterprise tier's response times are on the [support page](/en/support/). Open source and the Spring Batch path have nobody unless you contract it. What the migration buys is the window, and changing a job in a pull request instead of a ticket queue. Put that in the business case, not the licence saving.

## 9. How to begin

If we were starting this programme on Monday, this is the first quarter.

**Weeks 1 to 2: see the estate.** Export the definitions and the run history with the `ctminv` tool from the repository, or by hand from the Automation API and `autorep`. Run the classifier and the two queries. For each chain in the first two buckets, write down the name of the person who can explain it, whether a replay baseline exists, and whether the control framework allows the target. You will lose some chains at this step. Good. That is the list of what stays.

**Weeks 3 to 4: make the five decisions and sign the bridge.** UTC triggers and the business date as a parameter. Idempotent steps with keys, and the partition-and-rerun habit kept. The hidden-dependency review with the named people. The three data-boundary checks. The connection budget, agreed with the DBA, and the one-console operating model agreed with the NOC. Then the bridge contract: event naming standard, transport, the three rules, the three failure cases, DONE re-emitted. Get the review board to sign the lot before any chain moves, because every chain after that inherits them.

**Weeks 5 to 8: build wave 1 and start the shadow run.** Pick the lowest-intensity in-domain chain with the most slack to 06:00. Build it, run it in shadow mode against the real inputs, and reconcile every night. Put the kill tests in the pipeline, not just in the lab: kill the process at the step that matters most for that chain, every build.

**Weeks 9 to 13: through a month-end, then the checklist.** Let the shadow run carry a month-end. Explain every difference in writing. Then take the fourteen questions to the board, cut over with the old definition disabled and kept, and start wave 2 with the bridge.

What to foresee, so it does not surprise you later. A budget line for the old side staying alive through every parallel run. The yearly "what is this thing" question from procurement, which the checklist answers. The moment operations realises authoring has moved to pull requests. A chain that cannot move because nobody can explain it. A year-end you have to run through before the chains with annual processing can go. None of these are reasons not to start. They are the plan.

### The review-board checklist

1. Someone is named who can explain what the chain does.
2. A replay baseline exists, or has been created.
3. The control framework allows the target.
4. The business date is a parameter and the triggers are in UTC.
5. The dependency graph is exported and reviewed. Hidden time-gap dependencies were checked. JCL utility steps are accounted for.
6. Each cross-system edge has a bridge with the standard condition names, a deduplication key, and a named owner on each side.
7. The rerun procedure is written and tested, including a rerun for a past date and a mark-step-successful.
8. The operator console is agreed per environment, and operations has signed the authoring change.
9. The audit record is defined with compliance: exported nightly, purge gated on the export, masked where needed.
10. The connection budget is agreed with the DBA, parallel-run load included.
11. Job-store failover and a planned outage have been tested.
12. The shadow-mode parallel run went through a month-end and, where it applies, a year-end.
13. A change request per wave is filed.
14. The rollback switch was tested, and the old platform stays until the definition is gone.

---

The code, the Control-M and Autosys definitions, the inventory tooling, the bridge simulator and every raw result are in [the repository](https://github.com/iNicholasBE/control-m-to-java). The JobRunr Pro module needs a trial licence, which you can [request here](/en/try-jobrunr-pro/). The open-source module and the Spring Batch module run without it. If you want a second pair of eyes on one of your own chains against this checklist, ask us for an [Architecture Review](/en/training/architecture-review/).
