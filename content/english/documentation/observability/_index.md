---
title: "Observability"
description: "Know what your background jobs are doing, using the monitoring tools you already run."
keywords: ["JobRunr Metrics", "observability", "micrometer", "opentelemetry", "health check", "jmx"]
date: 2025-09-26T13:15:00+02:00
lastmod: 2026-12-10T00:00:00+01:00
menu:
  sidebar:
    identifier: observability
    name: Observability
    weight: 35
aliases: ["/documentation/configuration/metrics"]
---

Background jobs run without anyone watching, so a failing or stuck job often goes unnoticed until its effects show up. This section covers how to monitor JobRunr: whether jobs run, fail or pile up, and whether your background job servers are healthy.

## JobRunr observability stack

It's important that you're able to know how JobRunr is doing. We provide different options you can choose from (they can be combined):

- **[Dashboard]({{< ref "documentation/dashboard" >}})**: built into JobRunr, to inspect and manage jobs and servers.
- **[Logging]({{< ref "documentation/dashboard/logging-progress" >}})**: JobRunr logs through SLF4J.
- **[Server metrics]({{< ref "documentation/observability/server-metrics" >}})** and **[storage metrics]({{< ref "documentation/observability/storage-metrics" >}})**: exported through Micrometer.
- **[Health]({{< ref "documentation/observability/health" >}})**: a check on your framework's health endpoint.
- **[JMX]({{< ref "documentation/observability/jmx" >}})**: MBeans for any JMX client.
- {{< badge version="professional" >}}JobRunr Pro{{< /badge >}} **[Job timings]({{< ref "documentation/observability/pro/job-timings" >}})**: job durations and failure counts, exported through Micrometer.
- {{< badge version="professional" >}}JobRunr Pro{{< /badge >}} **[Job traces]({{< ref "documentation/observability/pro/job-traces" >}})**: jobs in your distributed traces, through OpenTelemetry or Micrometer Observation.

## Bring your own observability platform

JobRunr builds on the tools the JVM ecosystem already uses. For instance, we rely on Micrometer for collecting traces or metrics so that you can publish to the monitoring stack you already run (Prometheus, Grafana, Datadog, Jaeger, ...). 
