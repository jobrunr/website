---
plan: "pro"
title: "Job timings"
description: "Export job durations and failure counts per job to Micrometer."
keywords: ["observability", "configuration", "observability metrics", "metrics observability", "micrometer job timings", "observability in micrnaut", "observability in spring boot", "observability in quarkus"]
date: 2020-08-27T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    parent: observability
    weight: 30
aliases: ["/documentation/pro/observability"]
---
{{< trial-button >}}

{{< demo-callout step="18" label="Metrics That Matter" >}}

[Storage metrics]({{< ref "documentation/observability/storage-metrics" >}}) tell you how many jobs are in each state. Job timings go further: JobRunr Pro measures every job execution and reports how long jobs take and how often they fail, per job. Use them to graph durations in [Grafana](https://grafana.com), spot a job that gets slower over time, or alert when a specific job starts failing.

Job timings are exported through [Micrometer](https://micrometer.io/), so they end up in whatever monitoring backend your meter registry publishes to. They are recorded by the background job server, so only instances running one publish them.

## Configuration

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunrPro.configure()
  // ... other config
  .useMetrics(new JobRunrMicroMeterIntegration(meterRegistry, /* publishJobTimings */ true))
  .initialize();
```
{{< /codetab >}}
{{< codetab label="Micronaut" >}}
```properties
jobrunr.jobs.metrics.enabled=true
jobrunr.jobs.metrics.micrometer-timers.enabled=true
```
{{< /codetab >}}
{{< codetab label="Quarkus" >}}
```properties
quarkus.jobrunr.jobs.metrics.enabled=true
quarkus.jobrunr.jobs.metrics.micrometer-timers.enabled=true
```
{{< /codetab >}}
{{< codetab label="Spring" >}}
```properties
jobrunr.jobs.metrics.enabled=true
jobrunr.jobs.metrics.micrometer-timers.enabled=true
```
{{< /codetab >}}
{{< /codetabs >}}

### Publishing job labels

If your jobs have labels in the `key:value` format (e.g., `customer:a`), JobRunr Pro can add them as tags. A job labelled `customer:a` is then reported with the tag `job.labels.customer=a`.

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunrPro.configure()
  // ... other config
  .useMetrics(new JobRunrMicroMeterIntegration(meterRegistry, /* labelsToPublish */ "customer", "building"))
  .initialize();
```
{{< /codetab >}}
{{< codetab label="Micronaut" >}}
```properties
jobrunr.jobs.metrics.micrometer-timers.labels-to-publish=customer,building
```
{{< /codetab >}}
{{< codetab label="Quarkus" >}}
```properties
quarkus.jobrunr.jobs.metrics.micrometer-timers.labels-to-publish=customer,building
```
{{< /codetab >}}
{{< codetab label="Spring" >}}
```properties
jobrunr.jobs.metrics.micrometer-timers.labels-to-publish=customer,building
```
{{< /codetab >}}
{{< /codetabs >}}

> [!WARNING]
> Only publish labels with a small, fixed set of values. Every distinct value creates a new time series, and an unbounded set (a user id, an order id) leads to a [cardinality explosion](https://www.robustperception.io/cardinality-is-key/) that slows down and drives up the cost of your monitoring backend.

## What's published

- `jobrunr.jobs.runs.total` (counter): all job runs.
- `jobrunr.jobs.in-progress` (long task timer): jobs currently processing.
- `jobrunr.jobs.runs.succeeded` (timer): execution time of succeeded jobs.
- `jobrunr.jobs.runs.failed` (timer): execution time of failed jobs.
- `jobrunr.batch-jobs.runs.succeeded` (timer): execution time of succeeded batch jobs.
- `jobrunr.batch-jobs.runs.failed` (timer): execution time of failed batch jobs.
- `jobrunr.jobs.failures` (gauge): number of failed jobs.

The metrics are tagged with details of the executed job, such as the job type (`jobSignature`), the priority queue, the dynamic queue, the server name and the server tag. The same cardinality warning applies: give your background job servers a fixed name, and drop the tags you don't need in your backend, for instance with Prometheus' [`labeldrop`](https://prometheus.io/docs/prometheus/latest/configuration/configuration/).

For a complete setup with Prometheus, see the [metrics guide]({{< ref "guides/advanced/observability-metrics" >}}).

{{< trial-button >}}
