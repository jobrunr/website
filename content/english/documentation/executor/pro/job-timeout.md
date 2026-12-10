---
plan: "pro"
title: "Job time-outs"
description: "Cancel your jobs automatically if they take too long to complete"
keywords: ["job timeout", "job time out", "job configuration", "configuration job", "configurator jobs", "long complete time jobs", "3th party libraries", "job execution stuck", "jobs fail automatically", "failed state automatically", "automatically retry job"]
date: 2020-08-27T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    identifier: job-timeout
    parent: executor
    weight: 70
aliases: ["/documentation/pro/job-timeout"]
---
{{< trial-button >}}

Do you have jobs that take forever due to some 3th party libraries that are unreliable? Or are your job executions sometimes stuck due to networking issues? With JobRunr Pro, you can have your jobs fail automatically if they take too long. 

{{< demo-callout step="13" label="The Hung Job" >}}


## Usage via `@Job` annotation
Using a job timeout is really easy, again thanks to the `Job` annotation. Just add the annotation to your service method and specify the job process timeout in [ISO8601 Duration format](https://en.wikipedia.org/wiki/ISO_8601#Durations):
<figure>

```java
@Job(processTimeOut = "PT5M")
public void jobCanBeInterruptedIfItTakesTooLong() {
    System.out.println("This job will be interrupted if it stays longer than 5 minutes in PROCESSING state");
}
```

## Usage via `JobBuilder` pattern
When you are using the `JobBuilder` pattern, you can pass the serverTag via the `JobBuilder`.
<figure>

```java
jobScheduler.create(aJob()
        .withProcessTimeOut(Duration.ofMinutes(5))
        .withJobLambda(() -> System.out.println("This will not run parallel as it is guarded by a mutex"));
```
</figure>

<br>

> [!IMPORTANT] 
> If your `Job` times out, it will go to the `FAILED` state automatically. Using the default `Job` configuration, it will automatically retry thanks to the exponential back-off policy. Depending on your business need, this may not be the desired and it can make sense to change the amount of retries to for example 0.

## Configuration
Job time-outs don't require any configuration.

## External jobs and timeouts

External jobs can time out just like regular jobs, so they don't remain in `PROCESSED` state indefinitely while waiting for a signal. The timeout countdown for external jobs begins the moment it starts processing (going into `PROCESSING` state) and continues as the job remains in `PROCESSED` state awaiting the external signal confirming its success or failure.

{{< trial-button >}}
