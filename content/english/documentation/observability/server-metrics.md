---
title: "Server metrics"
description: "Monitor the resources and heartbeat of each background job server."
date: 2025-09-26T13:15:00+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    parent: observability
    weight: 10
---

Server metrics report the health and resource usage of each background job server: its heartbeat, its worker pool and the CPU and memory of the host and the JVM. Use them to spot a server that stopped sending heartbeats or runs out of memory.

Server metrics are exported through [Micrometer](https://micrometer.io/), so they end up in whatever monitoring backend your meter registry publishes to.

## Configuration

Server metrics are only published on instances that run a [background job server]({{< ref "documentation/executor" >}}), and require a Micrometer `MeterRegistry` in your application.

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunr.configure()
  // ... other config
  .useBackgroundJobServer()
  .useMetrics(new JobRunrMicroMeterIntegration(meterRegistry))
  .initialize();
```

This also publishes the [storage metrics]({{< ref "documentation/observability/storage-metrics" >}}).
{{< /codetab >}}
{{< codetab label="Micronaut" >}}
Enabled by default. To disable them:

```properties
jobrunr.background-job-server.metrics.enabled=false
```
{{< /codetab >}}
{{< codetab label="Quarkus" >}}
Disabled by default. To enable them:

```properties
quarkus.jobrunr.background-job-server.metrics.enabled=true
```
{{< /codetab >}}
{{< codetab label="Spring" >}}
Enabled by default. To disable them:

```properties
jobrunr.background-job-server.metrics.enabled=false
```

With Spring Boot Actuator, the metrics are listed at `/actuator/metrics`.
{{< /codetab >}}
{{< /codetabs >}}

## What's published

Every metric is tagged with `id`, the id of the background job server, so you can tell the servers of a cluster apart.

- `jobrunr.background-job-server.first-heartbeat`: when the server started, in epoch seconds. `-1` when the server is stopped.
- `jobrunr.background-job-server.last-heartbeat`: the last heartbeat of the server, in epoch seconds. `-1` when the server is stopped.
- `jobrunr.background-job-server.poll-interval-in-seconds`: the configured poll interval.
- `jobrunr.background-job-server.worker-pool-size`: the number of worker threads.
- `jobrunr.background-job-server.process-all-located-memory`: memory allocated by the JVM.
- `jobrunr.background-job-server.process-free-memory`: free memory in the JVM.
- `jobrunr.background-job-server.process-cpu-load`: CPU load of the JVM process.
- `jobrunr.background-job-server.system-total-memory`: total memory of the host.
- `jobrunr.background-job-server.system-free-memory`: free memory of the host.
- `jobrunr.background-job-server.system-cpu-load`: CPU load of the host.
- {{< badge version="professional" >}}JobRunr Pro{{< /badge >}} `jobrunr.background-job-server.license-valid-until`: when the license key expires, in epoch seconds.
- {{< badge version="professional" >}}JobRunr Pro{{< /badge >}} `jobrunr.background-job-server.license-time-to-live`: time left until the license key expires, in days.

A `last-heartbeat` that stops moving forward is a good signal to alert on: the server crashed or cannot reach the database.

With JobRunr Pro, alert on `license-time-to-live` to renew your license before it expires.
