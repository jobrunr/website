---
title: "Health"
description: "Report whether the background job server is running through your framework's health endpoint."
keywords: ["jobrunr health check", "spring boot actuator health", "quarkus smallrye health", "micronaut health"]
date: 2026-10-27T12:00:00+01:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    parent: observability
    weight: 50
---

The Spring Boot starter, the Quarkus extension and the Micronaut integration add a JobRunr check to your framework's health endpoint. It reports whether the [`BackgroundJobServer`]({{< ref "documentation/_index.md#backgroundjobserver" >}}) of this instance is running, so a load balancer, Kubernetes or your monitoring system can act when it stops. See [Deployment]({{< ref "documentation/deployment#health" >}}) for advice on using it in production.

## Configuration

{{< codetabs category="framework" >}}
{{< codetab label="Fluent API" >}}
There is no health endpoint when you configure JobRunr with the Fluent API. Monitor the background job server with [JMX]({{< ref "documentation/observability/jmx" >}}), where the `Running` attribute of the `BackgroundJobServer` MBean holds the same information, or with the [dashboard]({{< ref "documentation/dashboard" >}}). The dashboard's `/api/servers` REST endpoint returns every background job server in the cluster, including whether it is running and its last heartbeat.
{{< /codetab >}}
{{< codetab label="Micronaut" >}}
Add `micronaut-management` to your application. The check is registered as the `jobrunr` readiness indicator, available at `/health` and `/health/readiness`. It is only registered when a `BackgroundJobServer` bean exists.

Disable the check with:

```properties
jobrunr.health.enabled=false
```
{{< /codetab >}}
{{< codetab label="Quarkus" >}}
Add the `quarkus-smallrye-health` extension to your application. The check is registered as the `JobRunr` readiness check, available at `/q/health/ready`. It is only registered when the background job server is included in the build (`quarkus.jobrunr.background-job-server.included`, `true` by default).

Disable the check with the following build time property:

```properties
quarkus.jobrunr.health.enabled=false
```
{{< /codetab >}}
{{< codetab label="Spring" >}}
Add Spring Boot Actuator to your application. The check is registered as the `JobRunr` contributor of `/actuator/health`.

Disable the check with:

```properties
management.health.jobrunr.enabled=false
```
{{< /codetab >}}
{{< /codetabs >}}

## What's reported

- `UP` when the background job server is running, or when it is disabled on this instance.
- `DOWN` when the background job server is enabled but stopped.

The server stops, and the check goes `DOWN`, when it is stopped explicitly or when JobRunr [stops processing after too many exceptions]({{< ref "documentation/faq#jobrunr-stops-completely-if-the-sqlnosql-database-goes-down" >}}), for instance because the database is unreachable.

The check also returns the following details:

- `backgroundJobServer`: `enabled` or `disabled` on this instance.
- `backgroundJobServerStatus`: `running` or `stopped`. Only present when the server is enabled.

With Spring Boot Actuator, the details are only shown when `management.endpoint.health.show-details` allows it:

```json
{
  "status": "UP",
  "components": {
    "JobRunr": {
      "status": "UP",
      "details": {
        "backgroundJobServer": "enabled",
        "backgroundJobServerStatus": "running"
      }
    }
  }
}
```

JobRunr Pro reports more:

- `backgroundJobServerStatus` can also be `paused`, when processing is paused. The check stays `UP`: the server is healthy, it is just not taking new work.
- `licenseValidUntil` holds the expiry date of your license key.
- `WARNING` status if the license key is about to expire.
