---
title: "Job executor"
description: "Execute background jobs reliably with JobRunr's BackgroundJobServer, from single-node setups to distributed clusters."
keywords: ["background job server", "job processing", "worker threads", "distributed job processing", "master election", "java background jobs"]
date: 2026-12-08T00:00:00+01:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    identifier: executor
    name: Executor
    weight: 20
---

The [Job Scheduler]({{< ref "documentation/scheduler" >}}) stores your jobs in the database; the `BackgroundJobServer` picks them up and runs them. It runs inside your application, alongside your own code, so there is no need to deploy a separate process.

## Enabling the background job server

> [!IMPORTANT]
> The background job server is **disabled by default**. Without it, your jobs are created and stored but never processed.

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunr.configure()
    .useStorageProvider(storageProvider)
    .useBackgroundJobServer()
    .initialize();
```
{{< /codetab >}}
{{< codetab label="Micronaut" >}}
```yaml
jobrunr:
  background-job-server:
    enabled: true
```
{{< /codetab >}}
{{< codetab label="Quarkus" >}}
```properties
quarkus.jobrunr.background-job-server.enabled=true
```
{{< /codetab >}}
{{< codetab label="Spring" >}}
```properties
jobrunr.background-job-server.enabled=true
```
{{< /codetab >}}
{{< /codetabs >}}

Enable it only on the instances that should process jobs. Instances that only create jobs, for instance a web application handing work to dedicated workers, can leave it disabled. See [Deployment]({{< ref "documentation/deployment#instance-roles--deployment-topologies" >}}) for the common setups.

## Processing jobs and housekeeping

A background job server has two main roles: process jobs and perform housekeeping.

### Job processing

The background job server claim and process jobs in `ENQUEUED` state. When running in [cluster mode](#distributed-processing), then the servers compute for the available work.

Jobs are processed in FIFO mode, so in general, they are processed in order of arrival. Once a job is claimed, it's processed by the node to completion and moved to `SUCCEEDED` state. If the job fails, it's [scheduled for retry]({{< ref "documentation/executor/dealing-with-exceptions" >}}), or moved to `FAILED` state if all retries are exhausted.

> [!NOTE]
> FIFO is not a property that's strongly guaranteed. If you want sequential order, create a [multi-step job]({{< ref "guides/advanced/durable-executions" >}}) with `runStepOnce` or use [JobRunr Pro's job chains]({{< ref "documentation/scheduler/pro/job-chaining" >}}). Additionally, you may choose to introduce [priorities]({{< ref "documentation/executor/pro/priority-queues" >}}) or [fair-queues]({{< ref "documentation/executor/pro/dynamic-queues" >}}), which changes the order jobs are claimed.

#### Processing cycle

The background job server continuously repeats the following cycle:

1. **Polling.** Every poll interval (15 seconds by default), the server fetches enqueued jobs from the `StorageProvider`. It **keeps fetching while there is work** and free workers, so a large backlog is drained without waiting for the next poll. In JobRunr Pro, a worker wakes up when a job is enqueued.
2. **Claiming.** Before running a job, the server moves it to `PROCESSING`. JobRunr uses [optimistic locking](https://en.wikipedia.org/wiki/Optimistic_concurrency_control)---or short lived DB level locks when available---for this: if another server claimed the job first, the update fails and the job is skipped. This guarantees a job is only processed by one server at a time.
3. **Running.** The job runs on one of the server's worker threads. For jobs created with a Java 8 lambda on an instance method, or with a `JobRequest`, the service is retrieved from your IoC container at this point.
4. **Finishing.** The job moves to `SUCCEEDED`, or to `FAILED` when an exception is thrown. Failed jobs are [retried automatically]({{< ref "documentation/executor/dealing-with-exceptions" >}}), up to 10 times by default with an exponential back-off.

The number of jobs a server runs in parallel is its worker count. It defaults to the number of available processors multiplied by 8, or 16 when using [virtual threads]({{< ref "documentation/executor/virtual-threads" >}}). Both the worker count and the poll interval are configurable, see our [remarks on sizing a worker node]({{< ref "documentation/deployment#sizing-a-worker-node" >}}).

#### Graceful shutdown

When a server shuts down gracefully, it stops picking up new jobs and waits for the running ones to finish, up to `interrupt-jobs-await-duration-on-stop` (10 seconds by default). See [Graceful shutdown and orphan jobs]({{< ref "documentation/deployment#graceful-shutdown-and-orphan-jobs" >}}).

### Housekeeping duties

Besides processing jobs, the cluster has maintenance work to do. It is handled by the [master](#distributed-processing), on every poll interval:

- **Recurring jobs.** When a [recurring job]({{< ref "documentation/scheduler/recurring-jobs" >}}) is due, the master creates a new job for it.
- **Scheduled jobs.** [Scheduled jobs]({{< ref "documentation/scheduler/scheduling-jobs" >}}), including failed jobs waiting for a retry, are moved to `ENQUEUED` once their time has come.
- **Orphaned jobs.** A job that stays in `PROCESSING` without updates, because the server running it crashed or timed out, is orphaned. The master detects it and the job is retried (unless all retries have been exhausted).
- **Automatic cleanup.** Succeeded jobs move to `DELETED` after 36 hours, and deleted jobs are removed permanently after 72 hours. Both are configurable through `jobrunr.jobs.delete-succeeded-jobs-after` and `jobrunr.jobs.permanently-delete-deleted-jobs-after`. JobRunr Pro lets you set this per job with a [custom delete policy]({{< ref "documentation/executor/pro/custom-delete-policy" >}}).

Because only background job servers perform these duties, at least one must be running. Otherwise recurring jobs are not created, scheduled jobs are never enqueued and old jobs pile up. And because any background job server may become master, they must all be able to handle these housekeeping tasks.

> [!IMPORTANT]
> Failed jobs are not automatically cleaned up. These are incidents and they should be reviewed. JobRunr Pro allows to configure auto-cleanup for failed jobs. In JobRunr OSS, if you don't whish to review and manually delete every single failure, you may create a recurring job to do it for you.

## Distributed processing

There is no separate distributed mode to turn on. Every instance with the background job server enabled that points to the same database joins the cluster and starts processing jobs. Optimistic locking makes sure each job still runs once.

The servers coordinate through the database:

- **Heartbeats.** Every server announces itself and updates a heartbeat every poll interval (15 seconds by default). A server that misses several heartbeats in a row (4 by default), for instance because it crashed, is removed from the cluster.
- **Master election.** The longest-running server is elected master. On top of processing jobs, the master takes care of maintenance: it schedules recurring jobs, enqueues scheduled jobs when they are due, reschedules orphaned jobs (jobs that were processing on a server that disappeared) and deletes old jobs.
- **Failover.** When the master disappears, the next longest-running server takes over.

As the master does the maintenance, keep at least one background job server running: without one, scheduled and recurring jobs are not enqueued. See [Scaling out]({{< ref "documentation/deployment#scaling-out" >}}) for when adding servers helps and when it does not.

> [!CAUTION]
> Run at most one `BackgroundJobServer` per JVM. Scale out by running more instances of your application, not by starting more servers in one process.

## Next steps

- [Dependency injection]({{< ref "documentation/executor/background-jobs-dependencies" >}}): use your services inside your jobs.
- [Dealing with exceptions]({{< ref "documentation/executor/dealing-with-exceptions" >}}): retries and failed jobs.
- [Virtual threads]({{< ref "documentation/executor/virtual-threads" >}}): run your jobs on virtual threads.
- [Job filters]({{< ref "documentation/executor/job-filters" >}}): hook into the lifecycle of your jobs.

JobRunr Pro adds control over how and where jobs run, with [priority queues]({{< ref "documentation/executor/pro/priority-queues" >}}), [mutexes]({{< ref "documentation/executor/pro/mutexes" >}}), [rate limiters]({{< ref "documentation/executor/pro/rate-limiters" >}}), [server tags]({{< ref "documentation/executor/pro/server-tags" >}}), [instant job processing]({{< ref "documentation/executor/pro/instant-job-processing" >}}) and more.
