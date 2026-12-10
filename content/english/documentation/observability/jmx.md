---
title: "JMX"
description: "Monitor and control the background job server with JConsole, VisualVM or any other JMX client."
keywords: ["jobrunr jmx", "jmx mbean", "jconsole", "visualvm"]
date: 2026-10-27T12:00:00+01:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    parent: observability
    weight: 60
---

<!-- TODO add JobRunr Pro extra fields -->

JobRunr can register MBeans on the platform MBean server, so you can inspect and control the background job server with JConsole, VisualVM or any other JMX client. This is mostly useful when you configure JobRunr with the Fluent API, where there is no framework [health endpoint]({{< ref "documentation/observability/health" >}}).

## Configuration

JMX is only available through the [Fluent API]({{< ref "documentation/configuration/fluent" >}}). It requires a background job server on the instance:

```java
JobRunr.configure()
    .useStorageProvider(storageProvider)
    .useBackgroundJobServer()
    .useJmxExtensions()
    .initialize();
```

`useJmxExtensions()` also registers the job statistics MBean. These statistics are cluster-wide values queried from the storage provider, which adds load on your database. Leave them out with `useJmxExtensions(false)`, or register the extensions conditionally with `useJmxExtensionsIf(guard, reportJobStatistics)`.

## Usage

Connect your JMX client to the JVM and open the `org.jobrunr.server` domain. Attributes can be read like any other MBean, and the operations of the `BackgroundJobServer` MBean let you pause or stop processing on this instance, for instance before maintenance.

## What's published

All MBeans are registered under `org.jobrunr.server:type=BackgroundJobServerInfo`.

**`name=BackgroundJobServer`**
- Attributes: `Id`, `Running`, `ServerStatus`.
- Operations: `start`, `stop`, `pauseProcessing`, `resumeProcessing`.

**`name=BackgroundJobServerStatus`**
- Server: `Id`, `Name`, `Running`, `WorkerPoolSize`, `PollIntervalInSeconds`, `FirstHeartbeat`, `LastHeartbeat`.
- Job retention: `DeleteSucceededJobsAfter`, `PermanentlyDeleteDeletedJobsAfter`.
- Host: `SystemTotalMemory`, `SystemFreeMemory`, `SystemCpuLoad`.
- JVM: `ProcessMaxMemory`, `ProcessFreeMemory`, `ProcessAllocatedMemory`, `ProcessCpuLoad`.

**`name=BackgroundJobServerStatistics`**, only registered when job statistics are reported
- `Total`, `Scheduled`, `Enqueued`, `Processing`, `Failed`, `Succeeded`, `RecurringJobs`, `BackgroundJobServers` and `TimeStamp`, the moment the statistics were taken.
