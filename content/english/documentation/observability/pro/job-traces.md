---
plan: "pro"
title: "Job traces"
description: "Follow jobs through your distributed traces with OpenTelemetry or Micrometer Observation."
keywords: ["observability", "define observability", "real time observability", "it observability", "observability it", "integrates with observability platform", "jobs keep running", "opentelemetry", "jaeger"]
date: 2020-08-27T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    parent: observability
    weight: 40
---
{{< trial-button >}}

Job traces make your jobs part of your distributed traces. When a request enqueues a job, the job's execution joins the same trace, and so does every call the job makes to other services. In your tracing platform ([Jaeger](https://www.jaegertracing.io/), [Honeycomb](https://www.honeycomb.io), [New Relic](https://newrelic.com), ...) you can then follow a request from the HTTP call, through the job, to the services it calls, and see where time was spent or where it failed.

JobRunr Pro supports both [OpenTelemetry](https://opentelemetry.io/) and [Micrometer Observation](https://docs.micrometer.io/micrometer/reference/observation.html).

## Configuration

Your application needs tracing set up first, for instance through your framework's OpenTelemetry support. Then enable the integration of your choice:

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunrPro.configure()
  // ... other config
  .useTracing(JobRunrOpenTelemetryTracingConfiguration.usingOpenTelemetryTracing(tracer))
  .initialize();
```

Where `tracer` is an OpenTelemetry `Tracer`. `useTracing()` is available as of JobRunr Pro 8.1.0.
{{< /codetab >}}
{{< codetab label="Micronaut" >}}
```properties
# OpenTelemetry
jobrunr.jobs.metrics.otel-observability.enabled=true
# or Micrometer Observation
jobrunr.jobs.metrics.micrometer-observability.enabled=true
```
{{< /codetab >}}
{{< codetab label="Quarkus" >}}
```properties
# OpenTelemetry
quarkus.jobrunr.jobs.metrics.otel-observability.enabled=true
# or Micrometer Observation
quarkus.jobrunr.jobs.metrics.micrometer-observability.enabled=true
```
{{< /codetab >}}
{{< codetab label="Spring" >}}
```properties
# OpenTelemetry
jobrunr.jobs.metrics.otel-observability.enabled=true
# or Micrometer Observation
jobrunr.jobs.metrics.micrometer-observability.enabled=true
```
{{< /codetab >}}
{{< /codetabs >}}

### Linking from the dashboard

The JobRunr Pro dashboard shows the trace id of each job. Configure the URL of your Jaeger instance to turn it into a link to the trace:

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
```java
JobRunrPro.configure()
  // ... other config
  .useDashboard(usingStandardDashboardConfiguration()
    .andIntegration(new JaegerObservabilityIntegration("http://localhost:16686/")))
  .initialize();
```
{{< /codetab >}}
{{< codetab label="Micronaut" >}}
```properties
jobrunr.dashboard.integrations.observability.jaeger.root-url=http://localhost:16686/
```
{{< /codetab >}}
{{< codetab label="Quarkus" >}}
```properties
quarkus.jobrunr.dashboard.integrations.observability.jaeger.root-url=http://localhost:16686/
```
{{< /codetab >}}
{{< codetab label="Spring" >}}
```properties
jobrunr.dashboard.integrations.observability.jaeger.root-url=http://localhost:16686/
```
{{< /codetab >}}
{{< /codetabs >}}

> [!NOTE]
> Only Jaeger is supported for now. If your observability backend has a similar url to Jaeger's, you may be able to use this configuration. Please reach out if you'd like first class support for your observability platform.

![](/documentation/jobrunr-pro-traceid.png "The trace id of a job in the JobRunr Pro dashboard")

## What's published

- **Job execution.** Each run is recorded as a span, `jobrunr.job` with OpenTelemetry or `jobrunr.jobs` with Micrometer Observation, with job details such as the job name as attributes. If other instructions performed by the job are instrumented, for example an HTTP request, they appear as child spans.
- **Job creation.** When a job is created inside an ongoing trace, a `jobrunr.job` event is added to the current span.

![](/documentation/jobrunr-pro-jaeger-succeeded-job.png "Jaeger - a succeeded job with the calls it made to other services")

![](/documentation/jobrunr-pro-jaeger-failed-job.png "Jaeger - a failed job and where it went wrong")

For a complete setup across two services with Jaeger, see the [tracing guide]({{< ref "guides/advanced/observability-tracing" >}}).

{{< trial-button >}}
