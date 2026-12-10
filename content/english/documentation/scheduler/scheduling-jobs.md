---
title: "Scheduling jobs"
description: "Schedule jobs in the future and monitor them using the dashboard."
keywords: ["schedule", "scheduling", "scheduler", "java schedule method", "java schedule background job", "monitor jobs", "execute jobs", "by default", "job scheduling system", "batch scheduler", "batch scheduling", "best job scheduler", "task scheduling system", "task scheduler", "cron job", "task scheduling system"]
date: 2020-09-16T11:12:23+02:00
lastmod: 2026-12-10T00:00:00+01:00
layout: "documentation"
menu:
  sidebar:
    identifier: scheduling-jobs
    parent: scheduler
    weight: 15
aliases: ["/documentation/background-methods/scheduling-jobs"]
---
Sometimes you may want to postpone a method invocation; for example, to send an email to newly registered users a day after their registration.

## Scheduling a job

To do this, just call the `schedule` method and pass the desired delay. The `schedule` methods have overloads and accept:

- a [ZonedDateTime](https://docs.oracle.com/javase/8/docs/api/java/time/ZonedDateTime.html)
- an [OffsetDateTime](https://docs.oracle.com/javase/8/docs/api/java/time/OffsetDateTime.html)
- a [LocalDateTime](https://docs.oracle.com/javase/8/docs/api/java/time/LocalDateTime.html)
- and an [Instant](https://docs.oracle.com/javase/8/docs/api/java/time/Instant.html)

All DateTime objects are converted to an `Instant` - in case of the `LocalDateTime`, the systemDefault zoneId is used to convert it.

### Scheduling a job using a Java 8 lambda

<figure>

```java
BackgroundJob.<EmailService>schedule(Instant.now().plus(24, ChronoUnit.HOURS), 
  x -> x.sendNewlyRegisteredEmail());
```
<figcaption>Scheduling a background job in the future using BackgroundJob</figcaption>
</figure>

You can also use the `JobBuilder` to achieve the same result:
<figure>

```java
BackgroundJob.create(aJob()
    .withName("Send welcome email to newly registered users")
    .scheduleIn(Duration.ofDays(1))
    .<EmailService>withJobLambda(x -> x.sendNewlyRegisteredEmail()));
```
<figcaption>Scheduling emails is also possible using the JobBuilder pattern</figcaption>
</figure>

All of the above methods are of course also available on the `JobScheduler` bean, as an alternative to `BackgroundJob`:

<figure>

```java
@Inject
private JobScheduler jobScheduler;

jobScheduler.<EmailService>schedule(Instant.now().plus(24, ChronoUnit.HOURS), 
  x -> x.sendNewlyRegisteredEmail());
```
<figcaption>Scheduling a background job in the future using the JobScheduler bean</figcaption>
</figure>

### Scheduling a job using a JobRequest

<figure>

```java
BackgroundJobRequest.schedule(Instant.now().plus(24, ChronoUnit.HOURS), 
  new SendNewlyRegisteredEmailJobRequest());
```
<figcaption>Scheduling a background job in the future using BackgroundJobRequest</figcaption>
</figure>

You can also use the `JobBuilder` to achieve the same result:
<figure>

```java
BackgroundJobRequest.create(aJob()
  .scheduleIn(Duration.ofDays(1))
  .withJobRequest(new SendNewlyRegisteredEmailJobRequest()));
```
<figcaption>Scheduling a background job in the future using the JobBuilder pattern</figcaption>
</figure>

All of the above methods are also available on the `JobRequestScheduler` bean, as an alternative to `BackgroundJobRequest`:

<figure>

```java
@Inject
private JobRequestScheduler jobRequestScheduler;

jobRequestScheduler.schedule(Instant.now().plus(24, ChronoUnit.HOURS), 
  new SendNewlyRegisteredEmailJobRequest());
```
<figcaption>Scheduling a background job in the future using the JobRequestScheduler bean</figcaption>
</figure>

## Scheduling jobs in bulk

To schedule a lot of jobs at once, pass a `Stream` of `JobBuilder`s to the `create` method. Just like when [enqueueing jobs in bulk]({{< ref "documentation/scheduler/enqueueing-jobs#enqueueing-background-jobs-in-bulk" >}}), JobRunr saves these jobs in bulk to the database. Each `JobBuilder` can have its own schedule.

<figure>

```java
Stream<JobBuilder> jobStream = userRepository.getNewlyRegisteredUsers()
    .map(user -> aJob()
        .withName("Send welcome email to " + user.getEmail())
        .scheduleIn(Duration.ofDays(1))
        .<EmailService>withJobLambda(x -> x.sendNewlyRegisteredEmail(user.getId())));

BackgroundJob.create(jobStream);
```
<figcaption>Scheduling emails in bulk using a Stream of JobBuilders. This is also available on the JobScheduler and JobRequestScheduler beans.</figcaption>
</figure>

## When are scheduled jobs executed?

JobRunr's BackgroundJobServer periodically checks all scheduled jobs and enqueues them when it is time to run them, allowing workers to execute them. By default, the poll interval is equal to 15 seconds, but you can change it by passing the relevant argument to the `BackgroundJobServer` constructor or by changing the properties for your preferred framework.

> [!IMPORTANT]
> Scheduled jobs may not be executed on the exact moment you specified: whenever JobRunr fetches all the jobs that are scheduled and need to be executed, it fetches all jobs that need to happen in the next poll interval and enqueues them immediately. This may result in a difference of a couple of seconds. If you need real-time scheduling, then have a look at [JobRunr Pro]({{< ref "documentation/scheduler/pro/real-time-scheduling" >}}).

If you make use of the Carbon Aware API, you can add margins to the schedule: see the [carbon aware jobs]({{< ref "documentation/scheduler/carbon-aware-jobs" >}}) docs.
