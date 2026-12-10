---
title: "Storage metrics"
description: "Track how many jobs are in each state, as stored in your database."
date: 2025-09-26T13:15:00+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    parent: observability
    weight: 20
aliases: ["/documentation/observability/job-metrics"]
---

Storage metrics report what is stored in your database: how many jobs are in each state across the whole cluster: enqueued, processing, failed, ... Use them to see whether work piles up, for instance a growing number of enqueued jobs, or to alert when failed jobs appear.

Storage metrics are exported through [Micrometer](https://micrometer.io/), so they end up in whatever monitoring backend your meter registry publishes to.

> [!WARNING]
> The counts are queried from your database, which adds load to it. That's why storage metrics are disabled by default. Enable them on one instance, for example the one running the dashboard, rather than on every instance: every instance reports the same cluster-wide numbers.

## Configuration

Storage metrics require a Micrometer `MeterRegistry` in your application.

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunr.configure()
  // ... other config
  .useMetrics(new JobRunrMicroMeterIntegration(meterRegistry))
  .initialize();
```

On an instance with a background job server, this also publishes the [server metrics]({{< ref "documentation/observability/server-metrics" >}}).
{{< /codetab >}}
{{< codetab label="Micronaut" >}}
```properties
jobrunr.jobs.metrics.enabled=true
```
{{< /codetab >}}
{{< codetab label="Quarkus" >}}
```properties
quarkus.jobrunr.jobs.metrics.enabled=true
```
{{< /codetab >}}
{{< codetab label="Spring" >}}
```properties
jobrunr.jobs.metrics.enabled=true
```
{{< /codetab >}}
{{< /codetabs >}}

## What's published

A single gauge, `jobrunr.jobs.by-state`, with a `state` tag:

- `SCHEDULED`: jobs scheduled for later, including jobs waiting for a retry.
- `ENQUEUED`: jobs waiting to be processed.
- `PROCESSING`: jobs being processed.
- `SUCCEEDED`: succeeded jobs that are not deleted yet.
- `ALL_TIME_SUCCEEDED`: all jobs that ever succeeded.
- `FAILED`: jobs that failed after all retries.
- `DELETED`: deleted jobs that are not permanently removed yet.
- `RECURRING`: recurring jobs.
- `BACKGROUND_JOB_SERVERS`: background job servers in the cluster.

Filter on the tag to read one value. With Spring Boot Actuator, for example: [http://localhost:8080/actuator/metrics/jobrunr.jobs.by-state?tag=state:ENQUEUED](http://localhost:8080/actuator/metrics/jobrunr.jobs.by-state?tag=state:ENQUEUED).

{{< badge version="professional" >}}JobRunr Pro{{< /badge >}} For durations and failures per job, see [job timings]({{< ref "documentation/observability/pro/job-timings" >}}).
